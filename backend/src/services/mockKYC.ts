export const mockKYCService = {
  async verifyUser(
    userId: number
  ): Promise<{ status: "approved" | "rejected"; reason?: undefined | string }> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock approval (90% success rate)
    const approved = Math.random() > 0.1;
    return {
      status: approved ? "approved" : "rejected",
      reason: approved ? undefined : "Unable to verify identity documents",
    };
  },
};

export const mockDocuSignService = {
  async sendDocument(
    userId: number,
    dealId: number
  ): Promise<{ envelopeId: string }> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      envelopeId: `mock_envelope_${Date.now()}`,
    };
  },

  async getDocumentStatus(
    envelopeId: string
  ): Promise<{ status: "pending" | "signed" | "rejected" }> {
    // Mock signing (80% success rate)
    const signed = Math.random() > 0.2;
    return {
      status: signed ? "signed" : "pending",
    };
  },
};

export const mockFireblocksService = {
  async confirmPayment(
    participantId: number,
    amount: number
  ): Promise<{ confirmed: boolean; txId?: undefined | string }> {
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock payment confirmation (95% success rate)
    const confirmed = Math.random() > 0.05;
    return {
      confirmed,
      txId: confirmed ? `tx_${Date.now()}` : undefined,
    };
  },
};
