import React, { useState } from "react";
import { participantAPI } from "../../services/api";
import { Deal } from "../../types";

interface SharesToSellProps {
  deal: Deal;
  onSuccess: () => void;
}

const SharesToSell: React.FC<SharesToSellProps> = ({ deal, onSuccess }) => {
  const [sharesOffered, setSharesOffered] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sharesOffered || parseInt(sharesOffered) <= 0) {
      alert("Please enter a valid number of shares");
      return;
    }

    setIsSubmitting(true);

    try {
      await participantAPI.joinDeal(deal.id, {
        participantType: "seller",
        sharesOffered: parseInt(sharesOffered),
      });

      alert("Successfully joined the deal! KYC process has been initiated.");
      setShowForm(false);
      setSharesOffered("");
      onSuccess();
    } catch (error) {
      alert("Failed to join deal");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showForm) {
    return (
      <button onClick={() => setShowForm(true)} style={styles.joinButton}>
        Offer Shares for Sale
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h4>Offer Your Shares</h4>

      <div style={styles.formGroup}>
        <label style={styles.label}>Number of Shares to Sell</label>
        <input
          type="number"
          value={sharesOffered}
          onChange={(e) => setSharesOffered(e.target.value)}
          min="1"
          required
          style={styles.input}
          placeholder="Enter number of shares"
        />
      </div>

      <div style={styles.estimatedValue}>
        <strong>Estimated Value: </strong>$
        {(
          (parseInt(sharesOffered) || 0) *
          parseFloat(deal.price_per_share || "0")
        ).toLocaleString()}
      </div>

      <div style={styles.disclaimer}>
        <small>
          By submitting, you agree to the tender offer terms and consent to KYC
          verification. Documents will be provided for electronic signature
          after KYC approval.
        </small>
      </div>

      <div style={styles.actions}>
        <button
          type="button"
          onClick={() => setShowForm(false)}
          style={styles.cancelButton}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          style={styles.submitButton}
        >
          {isSubmitting ? "Submitting..." : "Submit Offer"}
        </button>
      </div>
    </form>
  );
};

const styles = {
  joinButton: {
    padding: "10px 20px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    marginTop: "15px",
  },
  form: {
    border: "2px solid #007bff",
    borderRadius: "8px",
    padding: "20px",
    marginTop: "15px",
    backgroundColor: "#f8f9fa",
  },
  formGroup: {
    marginBottom: "15px",
  },
  label: {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold",
    color: "#495057",
  },
  input: {
    width: "100%",
    padding: "10px",
    border: "1px solid #ced4da",
    borderRadius: "4px",
    fontSize: "14px",
  },
  estimatedValue: {
    padding: "10px",
    backgroundColor: "#e9ecef",
    borderRadius: "4px",
    marginBottom: "15px",
    fontSize: "16px",
  },
  disclaimer: {
    marginBottom: "20px",
    color: "#6c757d",
  },
  actions: {
    display: "flex",
    gap: "10px",
    justifyContent: "flex-end",
  },
  cancelButton: {
    padding: "10px 20px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  submitButton: {
    padding: "10px 20px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default SharesToSell;
