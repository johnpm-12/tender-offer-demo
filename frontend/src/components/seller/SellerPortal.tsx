import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import SharesToSell from "./SharesToSell";
import { dealAPI, participantAPI } from "../../services/api";
import { Deal, Participant } from "../../types";

const SellerPortal: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [myParticipations, setMyParticipations] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dealsResponse, participationsResponse] = await Promise.all([
        dealAPI.getDeals(),
        participantAPI.getMyParticipations(),
      ]);

      setDeals(dealsResponse.data.filter((deal) => deal.status === "active"));
      setMyParticipations(participationsResponse.data);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <Routes>
        <Route
          path="/"
          element={
            <SellerHome
              deals={deals}
              myParticipations={myParticipations}
              onParticipationAdded={loadData}
            />
          }
        />
        <Route
          path="/deals"
          element={
            <AvailableDeals
              deals={deals}
              myParticipations={myParticipations}
              onParticipationAdded={loadData}
            />
          }
        />
      </Routes>
    </div>
  );
};

interface SellerHomeProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const SellerHome: React.FC<SellerHomeProps> = ({ myParticipations }) => {
  const sellerParticipations = myParticipations.filter(
    (p) => p.participant_type === "seller"
  );

  return (
    <div>
      <h2>My Share Sales</h2>

      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{sellerParticipations.length}</h4>
          <p>Active Sales</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>
            {sellerParticipations
              .reduce((sum, p) => sum + (p.shares_offered || 0), 0)
              .toLocaleString()}
          </h4>
          <p>Shares Offered</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>
            {
              sellerParticipations.filter((p) => p.kyc_status === "approved")
                .length
            }
          </h4>
          <p>Approved Sales</p>
        </div>
      </div>

      <div style={styles.participationsList}>
        <h3>My Participations</h3>
        {sellerParticipations.length === 0 ? (
          <p>You haven't joined any deals yet.</p>
        ) : (
          sellerParticipations.map((participation) => (
            <ParticipationCard
              key={participation.id}
              participation={participation}
            />
          ))
        )}
      </div>
    </div>
  );
};

interface AvailableDealsProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const AvailableDeals: React.FC<AvailableDealsProps> = ({
  deals,
  myParticipations,
  onParticipationAdded,
}) => {
  return (
    <div>
      <h2>Available Tender Offers</h2>

      <div style={styles.dealsList}>
        {deals.length === 0 ? (
          <p>No active deals available.</p>
        ) : (
          deals.map((deal) => {
            const myParticipation = myParticipations.find(
              (p) => p.deal_id === deal.id
            );

            return (
              <DealCard
                key={deal.id}
                deal={deal}
                myParticipation={myParticipation}
                onParticipationAdded={onParticipationAdded}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

const ParticipationCard: React.FC<{ participation: Participant }> = ({
  participation,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "#28a745";
      case "pending":
        return "#ffc107";
      case "rejected":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  return (
    <div style={styles.participationCard}>
      <div style={styles.participationHeader}>
        <h4>{participation.deal_name}</h4>
        <span
          style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participation.kyc_status),
          }}
        >
          {participation.kyc_status}
        </span>
      </div>

      <div style={styles.participationDetails}>
        <div>
          <strong>Shares Offered:</strong>{" "}
          {participation.shares_offered?.toLocaleString()}
        </div>
        <div>
          <strong>KYC Status:</strong> {participation.kyc_status}
        </div>
        <div>
          <strong>Documents:</strong> {participation.document_status}
        </div>
        <div>
          <strong>Payment:</strong> {participation.payment_status}
        </div>
      </div>
    </div>
  );
};

interface DealCardProps {
  deal: Deal;
  myParticipation?: Participant;
  onParticipationAdded: () => void;
}

const DealCard: React.FC<DealCardProps> = ({
  deal,
  myParticipation,
  onParticipationAdded,
}) => {
  return (
    <div style={styles.dealCard}>
      <div style={styles.dealHeader}>
        <h4>{deal.name}</h4>
        <span style={styles.price}>${deal.price_per_share}/share</span>
      </div>

      <p>{deal.description}</p>

      <div style={styles.dealMeta}>
        <span>
          Closes: {new Date(deal.close_date || "").toLocaleDateString()}
        </span>
        <span>Cap: {deal.token_supply_cap?.toLocaleString()} tokens</span>
      </div>

      {myParticipation ? (
        <div style={styles.participationStatus}>
          <span>✓ Participating ({myParticipation.shares_offered} shares)</span>
          <span
            style={{
              ...styles.statusBadge,
              backgroundColor:
                myParticipation.kyc_status === "approved"
                  ? "#28a745"
                  : "#ffc107",
            }}
          >
            {myParticipation.kyc_status}
          </span>
        </div>
      ) : (
        <SharesToSell deal={deal} onSuccess={onParticipationAdded} />
      )}
    </div>
  );
};

const styles = {
  summary: {
    display: "flex",
    gap: "20px",
    marginBottom: "30px",
  },
  summaryCard: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    textAlign: "center" as const,
    minWidth: "150px",
  },
  participationsList: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  participationCard: {
    border: "1px solid #e9ecef",
    borderRadius: "6px",
    padding: "20px",
    marginBottom: "15px",
    backgroundColor: "#f8f9fa",
  },
  participationHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  participationDetails: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    fontSize: "14px",
  },
  dealsList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "20px",
  },
  dealCard: {
    backgroundColor: "white",
    padding: "25px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  dealHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  price: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#28a745",
  },
  dealMeta: {
    display: "flex",
    gap: "20px",
    fontSize: "14px",
    color: "#6c757d",
    margin: "15px 0",
  },
  participationStatus: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px",
    backgroundColor: "#d4edda",
    borderRadius: "4px",
    marginTop: "15px",
  },
  statusBadge: {
    padding: "4px 12px",
    borderRadius: "12px",
    color: "white",
    fontSize: "12px",
    fontWeight: "bold",
  },
};

export default SellerPortal;
