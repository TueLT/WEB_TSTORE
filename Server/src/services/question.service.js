const { ProductQuestion } = require('../models');
const { createHttpError } = require('../utils/httpError');
const { stripMongoFields } = require('../utils/mongo');
const { randomHex } = require('../utils/security');

const QUESTION_MAX_LENGTH = 800;
const ANSWER_MAX_LENGTH = 1200;

const normalizeQuestion = (questionItem = {}) => ({
  ...questionItem,
  status: questionItem.answer ? 'answered' : questionItem.status || 'pending',
});

const getQuestionsByProductId = async (productId = '') => {
  const normalizedProductId = String(productId || '').trim();

  if (!normalizedProductId) {
    throw createHttpError(400, 'Product id khong hop le.');
  }

  const questions = stripMongoFields(
    await ProductQuestion.find({ productId: normalizedProductId }).sort({ createdAt: -1 }).lean()
  );

  return {
    productId: normalizedProductId,
    totalQuestions: questions.length,
    questions: questions.map(normalizeQuestion),
  };
};

const createProductQuestion = async (productId = '', payload = {}, authenticatedUser = null) => {
  const normalizedProductId = String(productId || '').trim();
  const normalizedName =
    String(authenticatedUser?.fullName || '').trim() ||
    String(payload?.name || '').trim() ||
    'Khach hang';
  const normalizedQuestion = String(payload?.question || '').trim();

  if (!normalizedProductId) {
    throw createHttpError(400, 'Product id khong hop le.');
  }

  if (normalizedName.length < 2) {
    throw createHttpError(400, 'Vui long nhap ten toi thieu 2 ky tu.');
  }

  if (!normalizedQuestion) {
    throw createHttpError(400, 'Vui long nhap cau hoi.');
  }

  if (normalizedQuestion.length > QUESTION_MAX_LENGTH) {
    throw createHttpError(400, `Cau hoi khong duoc vuot qua ${QUESTION_MAX_LENGTH} ky tu.`);
  }

  const now = new Date().toISOString();
  const createdQuestion = stripMongoFields(
    await ProductQuestion.create({
      id: `q_${Date.now()}_${randomHex(4)}`,
      productId: normalizedProductId,
      userId: authenticatedUser?.id || '',
      name: normalizedName,
      question: normalizedQuestion,
      answer: '',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    })
  );

  return {
    message: 'Da gui cau hoi thanh cong.',
    question: normalizeQuestion(createdQuestion),
  };
};

const getAllQuestionsForAdmin = async () =>
  stripMongoFields(await ProductQuestion.find({}).sort({ createdAt: -1 }).lean()).map(normalizeQuestion);

const answerQuestionForAdmin = async (questionId = '', payload = {}, adminUser = null) => {
  const normalizedQuestionId = String(questionId || '').trim();
  const normalizedAnswer = String(payload?.answer || '').trim();

  if (!normalizedQuestionId) {
    throw createHttpError(404, 'Khong tim thay cau hoi can tra loi.');
  }

  if (!normalizedAnswer) {
    throw createHttpError(400, 'Vui long nhap noi dung tra loi.');
  }

  if (normalizedAnswer.length > ANSWER_MAX_LENGTH) {
    throw createHttpError(400, `Tra loi khong duoc vuot qua ${ANSWER_MAX_LENGTH} ky tu.`);
  }

  const now = new Date().toISOString();
  const updatedQuestion = stripMongoFields(
    await ProductQuestion.findOneAndUpdate(
      { id: normalizedQuestionId },
      {
        $set: {
          answer: normalizedAnswer,
          answeredBy: adminUser?.id || '',
          answeredByName: adminUser?.fullName || 'Admin',
          answeredAt: now,
          status: 'answered',
          updatedAt: now,
        },
      },
      { new: true }
    ).lean()
  );

  if (!updatedQuestion) {
    throw createHttpError(404, 'Khong tim thay cau hoi can tra loi.');
  }

  return {
    message: 'Da tra loi cau hoi thanh cong.',
    question: normalizeQuestion(updatedQuestion),
  };
};

const deleteQuestionForAdmin = async (questionId = '') => {
  const normalizedQuestionId = String(questionId || '').trim();

  if (!normalizedQuestionId) {
    throw createHttpError(404, 'Khong tim thay cau hoi can xoa.');
  }

  const deletedQuestion = stripMongoFields(
    await ProductQuestion.findOneAndDelete({ id: normalizedQuestionId }).lean()
  );

  if (!deletedQuestion) {
    throw createHttpError(404, 'Khong tim thay cau hoi can xoa.');
  }

  return {
    message: 'Da xoa cau hoi thanh cong.',
    question: normalizeQuestion(deletedQuestion),
  };
};

module.exports = {
  answerQuestionForAdmin,
  createProductQuestion,
  deleteQuestionForAdmin,
  getAllQuestionsForAdmin,
  getQuestionsByProductId,
};
