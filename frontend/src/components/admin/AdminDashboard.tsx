import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import DealConfiguration from "./DealConfiguration";
import DealOverview from "./DealOverview";
import { dealAPI, participantAPI } from "../../services/api";
import { Deal, Participant } from "../../types";

const AdminDashboard: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    try {
      const response = await dealAPI.getDeals();
      setDeals(response.data);
    } catch (error) {
      console.error("Failed to load deals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDealCreated = (newDeal: Deal) => {
    setDeals((prev) => [newDeal, ...prev]);
  };

  const handleStatusUpdate = async (dealId: number, newStatus: string) => {
    try {
      await dealAPI.updateDealStatus(dealId, newStatus);
      setDeals((prev) =>
        prev.map((deal) =>
          deal.id === dealId ? { ...deal, status: newStatus as any } : deal
        )
      );
    } catch (error) {
      alert("Failed to update deal status");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardHome deals={deals} onStatusUpdate={handleStatusUpdate} />
          }
        />
        <Route
          path="/deals"
          element={<DealConfiguration onDealCreated={handleDealCreated} />}
        />
        <Route path="/deal/:dealId" element={<DealOverview />} />
      </Routes>
    </div>
  );
};

interface DashboardHomeProps {
  deals: Deal[];
  onStatusUpdate: (dealId: number, status: string) => void;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({
  deals,
  onStatusUpdate,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "#6c757d";
      case "active":
        return "#28a745";
      case "closed":
        return "#ffc107";
      case "settled":
        return "#007bff";
      default:
        return "#6c757d";
    }
  };

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "draft":
        return "active";
      case "active":
        return "closed";
      case "closed":
        return "settled";
      default:
        return null;
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h2>Admin Dashboard</h2>
        <div style={styles.stats}>
          <div style={styles.statCard}>
            <h4>{deals.length}</h4>
            <p>Total Deals</p>
          </div>
          <div style={styles.statCard}>
            <h4>{deals.filter((d) => d.status === "active").length}</h4>
            <p>Active Deals</p>
          </div>
          <div style={styles.statCard}>
            <h4>{deals.filter((d) => d.status === "closed").length}</h4>
            <p>Closed Deals</p>
          </div>
        </div>
      </div>

      <div style={styles.dealsSection}>
        <h3>Recent Deals</h3>
        {deals.length === 0 ? (
          <p>No deals created yet.</p>
        ) : (
          <div style={styles.dealsList}>
            {deals.map((deal) => (
              <div key={deal.id} style={styles.dealCard}>
                <div style={styles.dealHeader}>
                  <h4>{deal.name}</h4>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(deal.status),
                    }}
                  >
                    {deal.status.toUpperCase()}
                  </span>
                </div>
                <p>{deal.description}</p>
                <div style={styles.dealDetails}>
                  <span>Price: ${deal.price_per_share || "TBD"}</span>
                  <span>
                    Cap:{" "}
                    {deal.token_supply_cap?.toLocaleString() || "Unlimited"}{" "}
                    tokens
                  </span>
                </div>
                <div style={styles.dealActions}>
                  {getNextStatus(deal.status) && (
                    <button
                      onClick={() =>
                        onStatusUpdate(deal.id, getNextStatus(deal.status)!)
                      }
                      style={styles.actionButton}
                    >
                      Mark as {getNextStatus(deal.status)?.toUpperCase()}
                    </button>
                  )}
                  <button style={styles.viewButton}>View Details</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: "30px",
  },
  stats: {
    display: "flex",
    gap: "20px",
    marginTop: "20px",
  },
  statCard: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    textAlign: "center" as const,
    minWidth: "120px",
  },
  dealsSection: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  dealsList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "15px",
    marginTop: "20px",
  },
  dealCard: {
    border: "1px solid #e9ecef",
    borderRadius: "6px",
    padding: "20px",
    backgroundColor: "#f8f9fa",
  },
  dealHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  statusBadge: {
    padding: "4px 12px",
    borderRadius: "12px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
  },
  dealDetails: {
    display: "flex",
    gap: "20px",
    fontSize: "14px",
    color: "#6c757d",
    margin: "15px 0",
  },
  dealActions: {
    display: "flex",
    gap: "10px",
    marginTop: "15px",
  },
  actionButton: {
    padding: "8px 16px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  viewButton: {
    padding: "8px 16px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default AdminDashboard;
