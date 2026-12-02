import React, { useState, useEffect } from 'react';
import ErrorMessage from '../common/ErrorMessage.jsx';
import { formatCurrency, formatDate } from '../../utils/format.js';

export function PayFineModal({
  isOpen,
  fine = null,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPaymentMethod('CASH');
      setNote('');
      setErrorMsg('');
    }
  }, [isOpen, fine]);

  if (!isOpen || !fine) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    onConfirm({
      payment_method: paymentMethod,
      note: note.trim() || undefined,
    });
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Thu Tiền Phạt Quá Hạn</h3>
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
            {errorMsg && <ErrorMessage message={errorMsg} />}

            {/* Fine info banner */}
            <div
              style={{
                backgroundColor: 'var(--color-bg-subtle, #f8fafc)',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid var(--color-border, #e2e8f0)',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Mã phiếu mượn:</span>
                <strong style={{ fontFamily: 'var(--font-mono, monospace)' }}>#{fine.borrowing_id}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Người mượn:</span>
                <strong>{fine.borrower_name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Thiết bị mượn:</span>
                <span>{fine.equipment_name} [{fine.equipment_code}]</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Hạn trả:</span>
                <span>{formatDate(fine.due_date)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span className="text-muted">Số ngày quá hạn:</span>
                <strong style={{ color: '#dc2626' }}>{fine.days_overdue} ngày</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed #cbd5e1' }}>
                <span style={{ fontWeight: 600, fontSize: '1rem' }}>Số tiền phạt phải thu:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#dc2626' }}>
                  {formatCurrency(fine.fine_amount)}
                </span>
              </div>
            </div>

            {/* Payment method */}
            <div className="form-group mb-3">
              <label className="form-label">
                Hình thức thanh toán <span className="text-danger">*</span>
              </label>
              <div style={{ display: 'flex', gap: '24px', marginTop: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="payMethod"
                    value="CASH"
                    checked={paymentMethod === 'CASH'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={isLoading}
                  />
                  <span>💵 Tiền mặt</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="payMethod"
                    value="TRANSFER"
                    checked={paymentMethod === 'TRANSFER'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={isLoading}
                  />
                  <span>🏦 Chuyển khoản</span>
                </label>
              </div>
            </div>

            {/* Note */}
            <div className="form-group mb-3">
              <label className="form-label" htmlFor="pay-note">
                Ghi chú thu tiền
              </label>
              <textarea
                id="pay-note"
                rows="2"
                className="form-control"
                placeholder="Ghi chú thêm về biên lai hoặc lý do trễ..."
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
              style={{ backgroundColor: '#16a34a', borderColor: '#16a34a' }}
              disabled={isLoading}
            >
              {isLoading ? 'Đang xử lý...' : 'Xác nhận đã thu tiền'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PayFineModal;
