import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import SharesToBuy from "./SharesToBuy";
import { dealAPI, participantAPI } from "../../services/api";
import { Deal, Participant } from "../../types";

const BuyerPortal: React.FC = () => {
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
          element={<BuyerHome myParticipations={myParticipations} />}
        />
        <Route
          path="/deals"
          element={
            <AvailableInvestments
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

interface BuyerHomeProps {
  myParticipations: Participant[];
}

const BuyerHome: React.FC<BuyerHomeProps> = ({ myParticipations }) => {
  const buyerParticipations = myParticipations.filter(
    (p) => p.participant_type === "buyer"
  );

  return (
    <div>
      <h2>My Investments</h2>

      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{buyerParticipations.length}</h4>
          <p>Active Investments</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>
            {buyerParticipations
              .reduce((sum, p) => sum + (p.shares_requested || 0), 0)
              .toLocaleString()}
          </h4>
          <p>Shares Requested</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>
            {
              buyerParticipations.filter((p) => p.kyc_status === "approved")
                .length
            }
          </h4>
          <p>Approved Investments</p>
        </div>
      </div>

      <div style={styles.participationsList}>
        <h3>My Investment Participations</h3>
        {buyerParticipations.length === 0 ? (
          <p>You haven't made any investments yet.</p>
        ) : (
          buyerParticipations.map((participation) => (
            <InvestmentCard
              key={participation.id}
              participation={participation}
            />
          ))
        )}
      </div>
    </div>
  );
};

interface AvailableInvestmentsProps {
  deals: Deal[];
  myParticipations: Participant[];
  onParticipationAdded: () => void;
}

const AvailableInvestments: React.FC<AvailableInvestmentsProps> = ({
  deals,
  myParticipations,
  onParticipationAdded,
}) => {
  return (
    <div>
      <h2>Available Investment Opportunities</h2>

      <div style={styles.dealsList}>
        {deals.length === 0 ? (
          <p>No active investment opportunities available.</p>
        ) : (
          deals.map((deal) => {
            const myParticipation = myParticipations.find(
              (p) => p.deal_id === deal.id
            );

            return (
              <InvestmentDealCard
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

const InvestmentCard: React.FC<{ participation: Participant }> = ({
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
          <strong>Shares Requested:</strong>{" "}
          {participation.shares_requested?.toLocaleString()}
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

interface InvestmentDealCardProps {
  deal: Deal;
  myParticipation?: Participant;
  onParticipationAdded: () => void;
}

const InvestmentDealCard: React.FC<InvestmentDealCardProps> = ({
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
        <span>Available: {deal.token_supply_cap?.toLocaleString()} shares</span>
      </div>

      {myParticipation ? (
        <div style={styles.participationStatus}>
          <span>✓ Investing ({myParticipation.shares_requested} shares)</span>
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
        <SharesToBuy deal={deal} onSuccess={onParticipationAdded} />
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

export default BuyerPortal;
