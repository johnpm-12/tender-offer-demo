import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { participantAPI } from '../../services/api';
import { Participant } from '../../types';

const DealOverview: React.FC = () => {
  const { dealId } = useParams<{ dealId: string }>();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (dealId) {
      loadParticipants();
    }
  }, [dealId]);

  const loadParticipants = async () => {
    try {
      const response = await participantAPI.getDealParticipants(parseInt(dealId!));
      setParticipants(response.data);
    } catch (error) {
      console.error('Failed to load participants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  const sellers = participants.filter(p => p.participant_type === 'seller');
  const buyers = participants.filter(p => p.participant_type === 'buyer');

  const totalSharesOffered = sellers.reduce((sum, p) => sum + (p.shares_offered || 0), 0);
  const totalSharesRequested = buyers.reduce((sum, p) => sum + (p.shares_requested || 0), 0);

  return (
    <div style={styles.container}>
      <h2>Deal Overview</h2>
      
      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h4>{totalSharesOffered.toLocaleString()}</h4>
          <p>Shares Offered</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{totalSharesRequested.toLocaleString()}</h4>
          <p>Shares Requested</p>
        </div>
        <div style={styles.summaryCard}>
          <h4>{participants.length}</h4>
          <p>Total Participants</p>
        </div>
      </div>

      <div style={styles.sections}>
        <div style={styles.section}>
          <h3>Sellers ({sellers.length})</h3>
          <div style={styles.participantsList}>
            {sellers.map(participant => (
              <ParticipantCard key={participant.id} participant={participant} />
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <h3>Buyers ({buyers.length})</h3>
          <div style={styles.participantsList}>
            {buyers.map(participant => (
              <ParticipantCard key={participant.id} participant={participant} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ParticipantCard: React.FC<{ participant: Participant }> = ({ participant }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#28a745';
      case 'pending': return '#ffc107';
      case 'rejected': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <div style={styles.participantCard}>
      <div style={styles.participantHeader}>
        <strong>{participant.first_name} {participant.last_name}</strong>
        <span style={styles.email}>{participant.email}</span>
      </div>
      
      <div style={styles.participantDetails}>
        <div>
          <strong>Shares:</strong> {
            participant.participant_type === 'seller' 
              ? participant.shares_offered?.toLocaleString()
              : participant.shares_requested?.toLocaleString()
          }
        </div>
        
        <div style={styles.statusRow}>
          <span>KYC:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.kyc_status)
          }}>
            {participant.kyc_status}
          </span>
        </div>
        
        <div style={styles.statusRow}>
          <span>Docs:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.document_status)
          }}>
            {participant.document_status}
          </span>
        </div>
        
        <div style={styles.statusRow}>
          <span>Payment:</span>
          <span style={{
            ...styles.statusBadge,
            backgroundColor: getStatusColor(participant.payment_status)
          }}>
            {participant.payment_status}
          </span>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px'
  },
  summary: {
    display: 'flex',
    gap: '20px',
    marginBottom: '30px'
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    minWidth: '150px'
  },
  sections: {
    display: 'flex',
    gap: '30px'
  },
  section: {
    flex: 1,
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  participantsList: {
    marginTop: '15px'
  },
  participantCard: {
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '15px',
    marginBottom: '10px',
    backgroundColor: '#f8f9fa'
  },
  participantHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  email: {
    color: '#6c757d',
    fontSize: '14px'
  },
  participantDetails: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    fontSize: '14px'
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  statusBadge: {
    padding: '2px 8px',
    borderRadius: '10px',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  }
};

export default DealOverview;
