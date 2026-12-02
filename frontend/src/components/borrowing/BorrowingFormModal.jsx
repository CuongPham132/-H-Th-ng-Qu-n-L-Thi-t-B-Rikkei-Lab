import React, { useState, useEffect } from 'react';
import equipmentService from '../../services/equipment.service.js';
import ErrorMessage from '../common/ErrorMessage.jsx';
import { toInputDate } from '../../utils/format.js';
import { MAX_BORROW_DAYS } from '../../utils/constants.js';

export function BorrowingFormModal({
  isOpen,
  preSelectedEquipmentId = null,
  isLoading = false,
  onSubmit,
  onCancel,
}) {
  const [equipments, setEquipments] = useState([]);
  const [isLoadingEquipments, setIsLoadingEquipments] = useState(false);

  const todayStr = toInputDate(new Date());
  const maxDueDate = new Date();
  maxDueDate.setDate(maxDueDate.getDate() + MAX_BORROW_DAYS);
  const maxDueDateStr = toInputDate(maxDueDate);

  const defaultDueDate = new Date();
  defaultDueDate.setDate(defaultDueDate.getDate() + 7);
  const defaultDueDateStr = toInputDate(defaultDueDate);

  const [equipmentId, setEquipmentId] = useState(preSelectedEquipmentId || '');
  const [borrowerName, setBorrowerName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [dueDate, setDueDate] = useState(defaultDueDateStr);
  const [note, setNote] = useState('');
  const [validationError, setValidationError] = useState('');

  // Load available equipments
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    async function loadEquipments() {
      try {
        setIsLoadingEquipments(true);
        const res = await equipmentService.getEquipments({ limit: 100 });
        if (isMounted) {
          const allEq = res.equipments || [];
          // Filter equipments that have available quantity > 0
          const availableOnly = allEq.filter((eq) => Number(eq.available_quantity) > 0);
          setEquipments(availableOnly);

          if (preSelectedEquipmentId) {
            setEquipmentId(preSelectedEquipmentId);
          } else if (availableOnly.length > 0 && !equipmentId) {
            setEquipmentId(availableOnly[0].id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setValidationError('Không thể tải danh sách thiết bị khả dụng.');
        }
      } finally {
        if (isMounted) setIsLoadingEquipments(false);
      }
    }

    loadEquipments();
    return () => {
      isMounted = false;
    };
  }, [isOpen, preSelectedEquipmentId]);

  // Selected equipment object
  const selectedEquipment = equipments.find((e) => Number(e.id) === Number(equipmentId));
  const maxAvailable = selectedEquipment ? Number(selectedEquipment.available_quantity) : 1;

  useEffect(() => {
    if (quantity > maxAvailable) {
      setQuantity(maxAvailable > 0 ? maxAvailable : 1);
    }
  }, [equipmentId, maxAvailable]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!equipmentId) {
      setValidationError('Vui lòng chọn thiết bị muốn mượn.');
      return;
    }

    if (!borrowerName.trim()) {
      setValidationError('Tên người mượn không được để trống.');
      return;
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      setValidationError('Số lượng mượn phải lớn hơn 0.');
      return;
    }

    if (qty > maxAvailable) {
      setValidationError(`Số lượng mượn không được vượt quá số lượng còn (${maxAvailable}).`);
      return;
    }

    if (!dueDate) {
      setValidationError('Vui lòng chọn hạn trả.');
      return;
    }

    if (dueDate < todayStr) {
      setValidationError('Hạn trả không được trước ngày mượn.');
      return;
    }

    if (dueDate > maxDueDateStr) {
      setValidationError(`Hạn trả tối đa không quá ${MAX_BORROW_DAYS} ngày kể từ ngày mượn.`);
      return;
    }

    onSubmit({
      equipment_id: Number(equipmentId),
      borrower_name: borrowerName.trim(),
      quantity: qty,
      due_date: dueDate,
      note: note.trim() || undefined,
    });
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: '560px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Tạo Phiếu Mượn Thiết Bị</h3>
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

            {/* Equipment select */}
            <div className="form-group mb-3">
              <label className="form-label" htmlFor="borrow-eq">
                Thiết bị cần mượn <span className="text-danger">*</span>
              </label>
              {isLoadingEquipments ? (
                <p className="text-muted" style={{ fontSize: '0.875rem' }}>Đang tải danh sách thiết bị...</p>
              ) : equipments.length === 0 ? (
                <div className="alert alert-warning" style={{ padding: '8px 12px', fontSize: '0.875rem' }}>
                  Hiện không có thiết bị nào còn sẵn trong kho để mượn.
                </div>
              ) : (
                <select
                  id="borrow-eq"
                  className="form-control select-control"
                  value={equipmentId}
                  onChange={(e) => setEquipmentId(e.target.value)}
                  disabled={isLoading}
                  required
                >
                  {equipments.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      [{eq.code}] {eq.name} (Còn sẵn: {eq.available_quantity})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Borrower name */}
            <div className="form-group mb-3">
              <label className="form-label" htmlFor="borrow-name">
                Tên người mượn <span className="text-danger">*</span>
              </label>
              <input
                id="borrow-name"
                type="text"
                className="form-control"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                disabled={isLoading}
                maxLength={120}
                required
              />
            </div>

            {/* Quantity */}
            <div className="form-group mb-3">
              <label className="form-label" htmlFor="borrow-qty">
                Số lượng mượn <span className="text-danger">*</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  id="borrow-qty"
                  type="number"
                  min="1"
                  max={maxAvailable}
                  className="form-control"
                  style={{ width: '120px' }}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  disabled={isLoading || equipments.length === 0}
                  required
                />
                <span className="text-muted" style={{ fontSize: '0.875rem' }}>
                  (Tối đa: <strong>{maxAvailable}</strong> cái)
                </span>
              </div>
            </div>

            {/* Dates row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div className="form-group">
                <label className="form-label">
                  Ngày mượn
                </label>
                <input
                  type="date"
                  className="form-control"
                  value={todayStr}
                  disabled
                  readOnly
                  title="Ngày mượn tự động lấy ngày hiện tại"
                />
                <small className="text-muted" style={{ display: 'block', marginTop: 2 }}>
                  Tự động lấy ngày hiện tại
                </small>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="borrow-due">
                  Hạn trả <span className="text-danger">*</span>
                </label>
                <input
                  id="borrow-due"
                  type="date"
                  className="form-control"
                  min={todayStr}
                  max={maxDueDateStr}
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isLoading}
                  required
                />
                <small className="text-muted" style={{ display: 'block', marginTop: 2 }}>
                  Tối đa 14 ngày ({maxDueDateStr})
                </small>
              </div>
            </div>

            {/* Note */}
            <div className="form-group mb-3">
              <label className="form-label" htmlFor="borrow-note">
                Ghi chú
              </label>
              <textarea
                id="borrow-note"
                rows="2"
                className="form-control"
                placeholder="Mục đích mượn, môn học hoặc lưu ý thêm..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                disabled={isLoading}
                maxLength={255}
              />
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
              disabled={isLoading || equipments.length === 0}
            >
              {isLoading ? 'Đang tạo...' : 'Xác nhận tạo phiếu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BorrowingFormModal;
