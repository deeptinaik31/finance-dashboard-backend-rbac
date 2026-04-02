import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITransaction extends Document {
  amount?: number;
  type?: 'income' | 'expense';
  category?: string;
  date?: Date;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>({
  amount: { type: Number, default: 0 },
  type: { type: String, enum: ['income', 'expense'], default: 'expense' },
  category: { type: String, default: 'Uncategorized' },
  date: { type: Date, default: Date.now },
  notes: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' }
}, {
  timestamps: true,
});

TransactionSchema.index({ date: -1 });
TransactionSchema.index({ type: 1 });

const Transaction: Model<ITransaction> = mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
export default Transaction;
