// lib/api.ts
// Replaced with mock data for frontend demonstration purposes

export async function getStats() {
    return {
        flagged_orders: 142,
        fraud_rate: 6.8,
        amount_at_risk: 3450000,
        amount_saved: 1280000,
        total_returns: 2088,
        avg_risk_score: 42
    };
}

export async function getOrders(params?: any) {
    return [
        {
            order_id: "ORD-9982X",
            customer_name: "Rahul Verma",
            customer_id: "CUST-441",
            city: "Mumbai",
            category: "Electronics",
            return_reason: "Item defective or doesn't work",
            order_value: 124999,
            risk_score: 92,
            return_day_gap: 1,
            return_count: 8,
            status: "Flagged"
        },
        {
            order_id: "ORD-7711Y",
            customer_name: "Sneha Patil",
            customer_id: "CUST-812",
            city: "Pune",
            category: "Clothing",
            return_reason: "Size too small",
            order_value: 4500,
            risk_score: 45,
            return_day_gap: 12,
            return_count: 2,
            status: "Cleared"
        },
        {
            order_id: "ORD-3320A",
            customer_name: "Amit Desai",
            customer_id: "CUST-104",
            city: "Delhi",
            category: "Electronics",
            return_reason: "Different item received",
            order_value: 85000,
            risk_score: 88,
            return_day_gap: 0,
            return_count: 5,
            status: "Flagged"
        },
        {
            order_id: "ORD-1194P",
            customer_name: "Kavita Sharma",
            customer_id: "CUST-650",
            city: "Bangalore",
            category: "Home Appliances",
            return_reason: "Not no longer needed",
            order_value: 12000,
            risk_score: 74,
            return_day_gap: 4,
            return_count: 4,
            status: "Pending Review"
        }
    ];
}

export async function getOrder(orderId: string) {
    return (await getOrders())[0];
}

export async function getFraudSummary(orderId: string) {
    return {
        summary: "CRITICAL RISK DETECTED: Customer has returned 8 high-value electronics in the last 6 months. High probability of return fraud (wardrobing or bricking). Pattern matches historical fraud rings operating in the Mumbai region. Immediate escalation recommended."
    };
}

export async function updateOrderStatus(orderId: string, status: string) {
    return { success: true };
}

export async function getTrends() {
    return [
        { week: "Week 1", total_returns: 120, flagged: 10 },
        { week: "Week 2", total_returns: 145, flagged: 15 },
        { week: "Week 3", total_returns: 130, flagged: 12 },
        { week: "Week 4", total_returns: 170, flagged: 25 },
        { week: "Week 5", total_returns: 150, flagged: 18 }
    ];
}

export async function getCategories() {
    return [
        { category: "Electronics", fraud_rate: 14.5 },
        { category: "Clothing", fraud_rate: 8.2 },
        { category: "Appliances", fraud_rate: 5.1 },
        { category: "Beauty", fraud_rate: 3.4 }
    ];
}

export async function getCities() {
    return ["Mumbai", "Delhi", "Bangalore", "Pune"];
}