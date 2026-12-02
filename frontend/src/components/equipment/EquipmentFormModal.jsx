import React, { useState, useEffect } from 'react';
import { EQUIPMENT_CATEGORIES } from '../../utils/constants.js';
import ErrorMessage from '../common/ErrorMessage.jsx';

/**
 * EquipmentFormModal
 * Modal dialog for creating or updating an equipment
 */
export function EquipmentFormModal({
  isOpen,
  equipment = null, // null for create, object for edit
  isLoading = false,
  onSubmit,
  onCancel,
}) {
  const isEdit = Boolean(equipment && equipment.id);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('laptop');
  const [totalQuantity, setTotalQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (equipment) {
      setCode(equipment.code || '');
      setName(equipment.name || '');
      setCategory(equipment.category || 'laptop');
      setTotalQuantity(equipment.total_quantity !== undefined ? equipment.total_quantity : 1);
    } else {
      setCode('');
      setName('');
      setCategory('laptop');
      setTotalQuantity(1);
    }
    setValidationError('');
  }, [equipment, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!code.trim()) {
      setValidationError('Mã thiết bị không được để trống.');
      return;
    }

    if (!name.trim()) {
      setValidationError('Tên thiết bị không được để trống.');
      return;
    }

    const qty = parseInt(totalQuantity, 10);
    if (isNaN(qty) || qty < 0) {
      setValidationError('Tổng số lượng phải là số nguyên không âm.');
      return;
    }

    if (isEdit) {
      const currentlyBorrowed = (equipment.total_quantity || 0) - (equipment.available_quantity || 0);
      if (qty < currentlyBorrowed) {
        setValidationError(`Tổng số lượng không được nhỏ hơn số lượng đang được mượn (${currentlyBorrowed}).`);
        return;
      }
      onSubmit({
        name: name.trim(),
        category,
        total_quantity: qty,
      });
    } else {
      onSubmit({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        category,
        total_quantity: qty,
      });
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <h3 className="modal-title">
            {isEdit ? 'Chỉnh Sửa Thiết Bị' : 'Thêm Thiết Bị Mới'}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Đóng"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {validationError && <ErrorMessage message={validationError} />}

            <div className="form-group mb-3">
              <label className="form-label" htmlFor="eq-code">
                Mã thiết bị <span className="text-danger">*</span>
              </label>
              <input
                id="eq-code"
                type="text"
                className="form-control"
                placeholder="Ví dụ: LAB-001"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={isEdit || isLoading}
                required
              />
              {isEdit && (
                <small className="text-muted" style={{ display: 'block', marginTop: 4 }}>
                  Mã thiết bị là định danh duy nhất và không thể thay đổi.
                </small>
              )}
            </div>

            <div className="form-group mb-3">
              <label className="form-label" htmlFor="eq-name">
                Tên thiết bị <span className="text-danger">*</span>
              </label>
              <input
                id="eq-name"
                type="text"
                className="form-control"
                placeholder="Nhập tên thiết bị (ví dụ: Laptop Dell XPS 15)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                maxLength={150}
                required
              />
            </div>

            <div className="form-group mb-3">
              <label className="form-label" htmlFor="eq-category">
                Loại thiết bị <span className="text-danger">*</span>
              </label>
              <select
                id="eq-category"
                className="form-control select-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isLoading}
              >
                {EQUIPMENT_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group mb-3">
              <label className="form-label" htmlFor="eq-qty">
                Tổng số lượng <span className="text-danger">*</span>
              </label>
              <input
                id="eq-qty"
                type="number"
                min="0"
                className="form-control"
                placeholder="Nhập tổng số lượng"
                value={totalQuantity}
                onChange={(e) => setTotalQuantity(e.target.value)}
                disabled={isLoading}
                required
              />
              {isEdit && equipment && (
                <small className="text-muted" style={{ display: 'block', marginTop: 4 }}>
                  Đang mượn: {(equipment.total_quantity || 0) - (equipment.available_quantity || 0)} | Khả dụng: {equipment.available_quantity || 0}
                </small>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EquipmentFormModal;
