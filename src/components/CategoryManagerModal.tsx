import React, { useState } from 'react';
import { BudgetCategory } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import {
  AVAILABLE_CATEGORY_ICONS,
  AVAILABLE_CATEGORY_COLORS,
  renderCategoryIcon,
} from '../utils/categoryIcons';
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Check,
  RotateCcw,
  Sparkles,
  PieChart,
  AlertCircle,
} from 'lucide-react';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: BudgetCategory[];
  onAddCategory: (category: BudgetCategory) => void;
  onUpdateCategory: (category: BudgetCategory) => void;
  onDeleteCategory: (categoryKey: string) => void;
  onResetCategorySpend: (categoryKey: string) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onResetCategorySpend,
}) => {
  if (!isOpen) return null;

  const [isAdding, setIsAdding] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);

  // Form states for new category
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('UtensilsCrossed');
  const [newColor, setNewColor] = useState('#0D5C63');
  const [newAllocation, setNewAllocation] = useState('1000');

  // Edit states
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editAllocation, setEditAllocation] = useState('');

  const handleStartEdit = (cat: BudgetCategory) => {
    setEditingKey(cat.key);
    setEditName(cat.name);
    setEditColor(cat.color);
    setEditAllocation(String(cat.allocated));
  };

  const handleSaveEdit = (key: string) => {
    const original = categories.find((c) => c.key === key);
    if (!original) return;

    onUpdateCategory({
      ...original,
      name: editName.trim() || original.name,
      color: editColor || original.color,
      allocated: parseInt(editAllocation.replace(/[^0-9]/g, ''), 10) || 0,
    });
    setEditingKey(null);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const key = newName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    const existing = categories.find((c) => c.key === key);
    const finalKey = existing ? `${key}_${Date.now()}` : key;

    const newCat: BudgetCategory = {
      key: finalKey,
      name: newName.trim(),
      icon: newIcon,
      color: newColor,
      allocated: parseInt(newAllocation.replace(/[^0-9]/g, ''), 10) || 0,
      spent: 0,
    };

    onAddCategory(newCat);
    setNewName('');
    setNewAllocation('1000');
    setIsAdding(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white rounded-[24px] shadow-card-level-2 border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#ECFDF5] text-[#0D5C63] flex items-center justify-center">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-[#0F172A] leading-tight">
                Category Control Center
              </h3>
              <p className="text-[12px] text-[#64748B]">
                Customize categories, budget allocations, colors, and reset spending
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Action button to add custom category */}
          {!isAdding && (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full py-2.5 px-4 rounded-[12px] border-2 border-dashed border-[#CBD5E1] hover:border-[#0D5C63] hover:bg-[#ECFDF5]/30 text-[#0D5C63] text-[13px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Custom Category</span>
            </button>
          )}

          {/* Add Category Form */}
          {isAdding && (
            <form onSubmit={handleCreateCategory} className="p-4 rounded-[16px] bg-[#F8FAFC] border border-[#CBD5E1] space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#0F172A]">
                  New Category Details
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-[12px] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Gym & Fitness, Gaming, Stationery"
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[#CBD5E1] bg-white text-[13px] text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                    Monthly Envelope (₹)
                  </label>
                  <input
                    type="number"
                    value={newAllocation}
                    onChange={(e) => setNewAllocation(e.target.value)}
                    placeholder="1000"
                    className="w-full h-[38px] px-3 rounded-[10px] border border-[#CBD5E1] bg-white text-[13px] font-bold text-[#0F172A] focus:outline-none focus:border-[#0D5C63]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                    Theme Color
                  </label>
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    {AVAILABLE_CATEGORY_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c.hex}
                        onClick={() => setNewColor(c.hex)}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          newColor === c.hex ? 'ring-2 ring-offset-1 ring-slate-700 scale-110' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Select Icon
                </label>
                <div className="flex items-center gap-2 flex-wrap max-h-24 overflow-y-auto p-1.5 bg-white rounded-[10px] border border-[#E2E8F0]">
                  {AVAILABLE_CATEGORY_ICONS.map((item) => (
                    <button
                      type="button"
                      key={item.name}
                      onClick={() => setNewIcon(item.name)}
                      className={`p-1.5 rounded-[8px] transition-all cursor-pointer ${
                        newIcon === item.name
                          ? 'bg-[#0D5C63] text-white shadow-xs'
                          : 'text-[#64748B] hover:bg-[#F1F5F9]'
                      }`}
                      title={item.label}
                    >
                      {renderCategoryIcon(item.name, 'w-4 h-4')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-[8px] text-[12px] font-semibold text-[#64748B] hover:bg-[#E2E8F0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-[8px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          )}

          {/* Existing Categories List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[12px] font-bold text-[#64748B] px-1">
              <span>All Active Categories ({categories.length})</span>
              <span>Allocated / Spent</span>
            </div>

            {categories.map((cat) => {
              const isEditing = editingKey === cat.key;
              const isDefault = [
                'canteen',
                'commute',
                'study',
                'hangouts',
                'tech',
                'college_fees',
              ].includes(cat.key);

              if (isEditing) {
                return (
                  <div
                    key={cat.key}
                    className="p-3 rounded-[14px] bg-[#F8FAFC] border-2 border-[#0D5C63] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold text-[#0F172A]">
                        Editing {cat.name}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#64748B] mb-0.5">
                          Name
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full h-[34px] px-2.5 rounded-[8px] border border-[#CBD5E1] bg-white text-[12px] text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#64748B] mb-0.5">
                          Envelope Budget (₹)
                        </label>
                        <input
                          type="number"
                          value={editAllocation}
                          onChange={(e) => setEditAllocation(e.target.value)}
                          className="w-full h-[34px] px-2.5 rounded-[8px] border border-[#CBD5E1] bg-white text-[12px] font-bold text-[#0F172A]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        {AVAILABLE_CATEGORY_COLORS.slice(0, 6).map((c) => (
                          <button
                            type="button"
                            key={c.hex}
                            onClick={() => setEditColor(c.hex)}
                            className={`w-5 h-5 rounded-full cursor-pointer ${
                              editColor === c.hex ? 'ring-2 ring-slate-800 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingKey(null)}
                          className="px-2.5 py-1 rounded-[6px] text-[11px] font-semibold text-[#64748B] hover:bg-[#E2E8F0] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(cat.key)}
                          className="px-3 py-1 rounded-[6px] bg-[#0D5C63] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={cat.key}
                  className="p-3 rounded-[14px] bg-white border border-[#E2E8F0] hover:border-[#CBD5E1] flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-8 h-8 rounded-[10px] flex items-center justify-center text-white shrink-0 shadow-2xs"
                      style={{ backgroundColor: cat.color }}
                    >
                      {renderCategoryIcon(cat.icon, 'w-4 h-4 text-white')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-bold text-[#0F172A] truncate">
                          {cat.name}
                        </span>
                        {!isDefault && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#ECFDF5] text-[#0D5C63]">
                            Custom
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#64748B]">
                        Envelope: ₹{formatIndianNumber(cat.allocated)} • Spent: ₹{formatIndianNumber(cat.spent)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Reset Spend to 0 */}
                    {cat.spent > 0 && (
                      <button
                        onClick={() => onResetCategorySpend(cat.key)}
                        className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#0D5C63] hover:bg-[#ECFDF5] transition-colors cursor-pointer"
                        title="Reset category spent to ₹0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Edit */}
                    <button
                      onClick={() => handleStartEdit(cat)}
                      className="p-1.5 rounded-[8px] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Custom Category */}
                    {!isDefault && (
                      <button
                        onClick={() => onDeleteCategory(cat.key)}
                        className="p-1.5 rounded-[8px] text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[12px] text-[#64748B]">
          <span>Changes are reflected instantly in the spending pie chart.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-[10px] bg-[#0F172A] hover:bg-slate-800 text-white font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
