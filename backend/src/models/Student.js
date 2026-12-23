import mongoose from 'mongoose';

const practiceConfigSchema = new mongoose.Schema(
  {
    modules: {
      eyeContact: { type: Boolean, default: true },
      lipMovement: { type: Boolean, default: true },
      facialExpression: { type: Boolean, default: true },
      bodyLanguage: { type: Boolean, default: true },
      voiceAndSpeech: { type: Boolean, default: true },
    },
    topic: {
      type: String,
      enum: [
        'General Presentation',
        'Self Introduction',
        'Job Interview',
        'Group Discussion',
        'Custom Topic',
      ],
      default: 'General Presentation',
    },
    customTopic: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    durationMinutes: {
      type: Number,
      enum: [1, 2, 5, 10],
      default: 5,
    },
    language: {
      type: String,
      enum: ['English', 'Hindi', 'Hinglish'],
      default: 'English',
    },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    practiceConfig: {
      type: practiceConfigSchema,
      default: () => ({}),
    },
    // Future phases populate real session records instead of defaults
    performance: {
      totalSessions: { type: Number, default: 0 },
      totalPracticeMinutes: { type: Number, default: 0 },
      lastPracticeDate: { type: Date, default: null },
      overallProgress: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
  }
);

export const Student =
  mongoose.models.Student || mongoose.model('Student', studentSchema);
