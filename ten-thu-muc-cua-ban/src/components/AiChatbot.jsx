import { useEffect, useMemo, useRef, useState } from 'react';

import { askAiChatbot } from '../services/api';

const MAX_IMAGE_SIZE = 1280;
const INITIAL_MESSAGES = [
  {
    role: 'assistant',
    text: 'Xin chào, mình là TSTORE AI. Mình có thể tư vấn điện thoại, phụ kiện, so sánh sản phẩm và phân tích ảnh bạn gửi.',
  },
];

const QUICK_PROMPTS = [
  'Tư vấn điện thoại chụp ảnh đẹp',
  'So sánh Samsung và iPhone',
  'Gợi ý phụ kiện cần mua',
  'Phân tích ảnh sản phẩm này',
];

const fileToResizedBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, mimeType === 'image/jpeg' ? 0.86 : undefined);
        const [, data = ''] = dataUrl.split(',');

        resolve({
          data,
          mimeType,
          name: file.name || 'Ảnh đã dán',
          previewUrl: dataUrl,
        });
      };
      image.onerror = () => reject(new Error('Không thể đọc hình ảnh này.'));
      image.src = String(reader.result || '');
    };

    reader.onerror = () => reject(new Error('Không thể tải file ảnh.'));
    reader.readAsDataURL(file);
  });

const getImageFileFromClipboard = (clipboardData) => {
  const items = Array.from(clipboardData?.items || []);
  const imageItem = items.find((item) => item.kind === 'file' && item.type.startsWith('image/'));

  return imageItem?.getAsFile() || null;
};

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const recentHistory = useMemo(
    () =>
      messages
        .filter((message) => message.text)
        .slice(-8)
        .map((message) => ({
          role: message.role,
          text: message.text,
        })),
    [messages]
  );

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [isOpen, messages, isSending]);

  const handleChooseImage = () => {
    fileInputRef.current?.click();
  };

  const selectImageFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      setImageError('Vui lòng chọn đúng file hình ảnh.');
      return false;
    }

    try {
      setImageError('');
      const imagePayload = await fileToResizedBase64(file);
      setSelectedImage(imagePayload);
      return true;
    } catch (error) {
      setImageError(error.message || 'Không thể xử lý hình ảnh.');
      return false;
    }
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    await selectImageFile(file);
  };

  const handlePaste = async (event) => {
    if (isSending) return;

    const file = getImageFileFromClipboard(event.clipboardData);
    if (!file) return;

    event.preventDefault();
    await selectImageFile(file);
  };

  const sendMessage = async (overrideText = '') => {
    const text = String(overrideText || inputValue).trim();

    if ((!text && !selectedImage) || isSending) {
      return;
    }

    const outgoingImage = selectedImage;
    const userMessage = {
      role: 'user',
      text: text || 'Hãy phân tích hình ảnh này.',
      imagePreviewUrl: outgoingImage?.previewUrl || '',
    };

    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInputValue('');
    setSelectedImage(null);
    setImageError('');
    setIsSending(true);

    try {
      const response = await askAiChatbot({
        message: userMessage.text,
        image: outgoingImage
          ? {
              data: outgoingImage.data,
              mimeType: outgoingImage.mimeType,
              name: outgoingImage.name,
            }
          : null,
        history: recentHistory,
      });

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          text:
            response?.reply ||
            'Mình đã nhận được câu hỏi, nhưng chưa có câu trả lời rõ ràng. Bạn thử hỏi lại ngắn gọn hơn nhé.',
        },
      ]);
    } catch (error) {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          role: 'assistant',
          text:
            error?.response?.data?.message ||
            'Mình chưa kết nối được AI lúc này. Bạn thử lại sau ít phút nhé.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <div className={`ai-chatbot ${isOpen ? 'is-open' : ''}`}>
      {isOpen && (
        <section className="ai-chatbot-panel" aria-label="Trợ lý TSTORE AI" onPaste={handlePaste}>
          <header className="ai-chatbot-header">
            <div className="ai-chatbot-identity">
              <span className="ai-chatbot-mark" aria-hidden="true">
                AI
              </span>
              <div>
                <p>TSTORE AI</p>
                <span>Trợ lý mua sắm thông minh</span>
              </div>
            </div>
            <button type="button" className="ai-chatbot-icon-btn" onClick={() => setIsOpen(false)} aria-label="Đóng trợ lý">
              <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </header>

          <div className="ai-chatbot-messages">
            {messages.map((message, index) => (
              <div className={`ai-chatbot-message ${message.role === 'user' ? 'from-user' : 'from-ai'}`} key={`${message.role}-${index}`}>
                {message.imagePreviewUrl && (
                  <img className="ai-chatbot-message-image" src={message.imagePreviewUrl} alt="Ảnh người dùng gửi" />
                )}
                <p>{message.text}</p>
              </div>
            ))}

            {isSending && (
              <div className="ai-chatbot-message from-ai is-typing">
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-chatbot-prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button type="button" key={prompt} onClick={() => sendMessage(prompt)} disabled={isSending}>
                {prompt}
              </button>
            ))}
          </div>

          {selectedImage && (
            <div className="ai-chatbot-image-preview">
              <img src={selectedImage.previewUrl} alt="Ảnh sẽ gửi cho AI" />
              <div>
                <span>{selectedImage.name}</span>
                <button type="button" onClick={() => setSelectedImage(null)}>
                  Bỏ ảnh
                </button>
              </div>
            </div>
          )}

          {imageError && <p className="ai-chatbot-error">{imageError}</p>}

          <form className="ai-chatbot-composer" onSubmit={handleSubmit}>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} hidden />
            <button type="button" className="ai-chatbot-tool-btn" onClick={handleChooseImage} aria-label="Gửi hình ảnh">
              <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="1.8" fill="none">
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <circle cx="8.5" cy="9.5" r="1.5" />
                <path d="m21 16-5-5L5 20" />
              </svg>
            </button>
            <textarea
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Hỏi về sản phẩm, gửi ảnh để AI nhận diện..."
              rows={1}
              disabled={isSending}
            />
            <button type="submit" className="ai-chatbot-send-btn" disabled={isSending || (!inputValue.trim() && !selectedImage)} aria-label="Gửi tin nhắn">
              <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button type="button" className="ai-chatbot-launcher" onClick={() => setIsOpen((value) => !value)} aria-label="Mở trợ lý TSTORE AI">
        <span className="ai-chatbot-launcher-core">
          {isOpen ? (
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="1.8" fill="none">
              <path d="M12 3v3" />
              <path d="M12 18v3" />
              <rect x="5" y="6" width="14" height="12" rx="4" />
              <path d="M9 11h.01" />
              <path d="M15 11h.01" />
              <path d="M9.5 14.5h5" />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
}
