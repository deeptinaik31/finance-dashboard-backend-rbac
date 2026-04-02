'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Plus, Trash2, Edit } from 'lucide-react';

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // form state
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) setTransactions(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = { amount: Number(amount), type, category, notes };
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/transactions/${editingId}` : '/api/transactions';
    
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    setIsOpen(false);
    resetForm();
    fetchTransactions();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure?')) {
      await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      fetchTransactions();
    }
  };

  const handleEdit = (tx: any) => {
    setEditingId(tx._id);
    setAmount(tx.amount.toString());
    setType(tx.type);
    setCategory(tx.category || '');
    setNotes(tx.notes || '');
    setIsOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setAmount('');
    setType('expense');
    setCategory('');
    setNotes('');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-500 mt-1">Manage your financial records.</p>
        </div>
        {user?.role === 'admin' && (
          <button onClick={() => { resetForm(); setIsOpen(true); }} className="flex items-center gap-2 bg-lime-500 hover:bg-lime-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm">
            <Plus size={18} /> Add Transaction
          </button>
        )}
      </div>

      {isOpen && (
        <div className="bg-white p-6 border border-gray-200 rounded-xl shadow-sm mb-6">
          <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit' : 'Add'} Transaction</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm mb-1">Amount</label><input required type="number" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm mb-1">Type</label><select value={type} onChange={e=>setType(e.target.value)} className="w-full px-3 py-2 border rounded-lg"><option value="income">Income</option><option value="expense">Expense</option></select></div>
            <div><label className="block text-sm mb-1">Category</label><input required type="text" value={category} onChange={e=>setCategory(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm mb-1">Notes</label><input type="text" value={notes} onChange={e=>setNotes(e.target.value)} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-lime-500 text-white px-4 py-2 rounded-lg">Save</button>
              <button type="button" onClick={() => setIsOpen(false)} className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
            <tr>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium">Category</th>
              <th className="p-4 font-medium">Type</th>
              <th className="p-4 font-medium">Amount</th>
              {user?.role === 'admin' && <th className="p-4 font-medium text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx: any) => (
              <tr key={tx._id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 text-sm text-gray-600">{new Date(tx.date).toLocaleDateString()}</td>
                <td className="p-4 text-sm font-medium text-gray-900">{tx.category}</td>
                <td className="p-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${tx.type==='income'?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>
                    {tx.type}
                  </span>
                </td>
                <td className={`p-4 text-sm font-bold ${tx.type==='income'?'text-green-600':'text-red-600'}`}>
                  ${tx.amount.toLocaleString()}
                </td>
                {user?.role === 'admin' && (
                  <td className="p-4 text-right">
                    <button onClick={() => handleEdit(tx)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(tx._id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                  </td>
                )}
              </tr>
            ))}
            {transactions.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-500">No transactions found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
