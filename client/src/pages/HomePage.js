import React, { useState, useEffect, useCallback } from "react";
import { Modal, Form, Input, Select, Button, message, Spin, Table, DatePicker } from "antd";
import { UnorderedListOutlined, AreaChartOutlined } from "@ant-design/icons";
import Layout from "../components/Layout";
import axios from "axios";
import moment from "moment";

const { RangePicker } = DatePicker;
const { Option } = Select;

const HomePage = () => {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allTransactions, setAllTransactions] = useState([]);
  const [form] = Form.useForm();
  const [frequency, setFrequency] = useState("7");
  const [selectedDate, setSelectedDate] = useState(null);
  const [type, setType] = useState("all");
  const [viewType, setViewType] = useState("table");

  // New states for totals
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [balance, setBalance] = useState(0);

  // Table columns
  const columns = [
    { title: "Amount", dataIndex: "amount", key: "amount" },
    { title: "Type", dataIndex: "type", key: "type" },
    { title: "Category", dataIndex: "category", key: "category" },
    { title: "Date", dataIndex: "date", key: "date", render: (text) => moment(text).format("DD/MM/YYYY") },
    { title: "Reference", dataIndex: "reference", key: "reference" },
    { title: "Description", dataIndex: "description", key: "description" },
  ];

  // Fetch transactions
  const getAllTransactions = useCallback(async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      setLoading(true);

      const payload = { userid: user._id, frequency };

      if (frequency === "custom" && selectedDate) {
        payload.selectedDate = selectedDate.map((date) => date.toDate());
      }

      if (type !== "all") {
        payload.type = type;
      }

      const response = await axios.post("/api/v1/transactions/get-transactions", payload);

      const transactions = Array.isArray(response.data)
        ? response.data
        : response.data.transactions || [];

      const transactionsWithKey = transactions.map((txn) => ({ ...txn, key: txn._id }));

      setAllTransactions(transactionsWithKey);

      // Calculate totals
      const income = transactionsWithKey
        .filter(txn => txn.type === "income")
        .reduce((sum, txn) => sum + txn.amount, 0);
      const expense = transactionsWithKey
        .filter(txn => txn.type === "expense")
        .reduce((sum, txn) => sum + txn.amount, 0);

      setTotalIncome(income);
      setTotalExpense(expense);
      setBalance(income - expense);

      setLoading(false);
    } catch (error) {
      setLoading(false);
      message.error("Failed to fetch transactions");
      console.error(error);
    }
  }, [frequency, selectedDate, type]);

  useEffect(() => {
    getAllTransactions();
  }, [getAllTransactions]);

  const handleSubmit = async (values) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) return;

      setLoading(true);

      await axios.post("/api/v1/transactions/add-transaction", {
        ...values,
        userid: user._id,
      });

      message.success("Transaction added successfully!");
      form.resetFields();
      setShowModal(false);
      getAllTransactions();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      message.error(error.response?.data?.message || "Failed to add transaction");
      console.error(error);
    }
  };

  return (
    <Layout>
      {loading && (
        <div className="text-center my-2">
          <Spin size="large" tip="Processing..." />
        </div>
      )}

      {/* Totals Summary */}
      <div className="summary mb-3 d-flex justify-content-around">
        <h6>Total Income: ₹{totalIncome}</h6>
        <h6>Total Expense: ₹{totalExpense}</h6>
        <h6>Balance: ₹{balance}</h6>
      </div>

      <div className="filters d-flex justify-content-between mb-3">
        {/* Frequency Filter */}
        <div>
          <h6>Select Frequency</h6>
          <Select
            value={frequency}
            onChange={(value) => {
              setFrequency(value);
              if (value !== "custom") setSelectedDate(null);
            }}
            style={{ width: 150 }}
          >
            <Option value="7">Last 1 Week</Option>
            <Option value="30">Last 1 Month</Option>
            <Option value="365">Last 1 Year</Option>
            <Option value="custom">Custom</Option>
          </Select>

          {frequency === "custom" && (
            <RangePicker
              value={selectedDate}
              onChange={(dates) => setSelectedDate(dates)}
              style={{ marginLeft: 10 }}
            />
          )}
        </div>

        {/* Type Filter */}
        <div>
          <h6>Filter by Type</h6>
          <Select
            value={type}
            onChange={(value) => setType(value)}
            style={{ width: 150 }}
          >
            <Option value="all">ALL</Option>
            <Option value="income">INCOME</Option>
            <Option value="expense">EXPENSE</Option>
          </Select>
        </div>

        {/* View Toggle */}
        <div className="mx-2">
          <UnorderedListOutlined
            className="mx-2"
            onClick={() => setViewType("table")}
          />
          <AreaChartOutlined
            className="mx-2"
            onClick={() => setViewType("analytics")}
          />
        </div>

        {/* Add Transaction Button */}
        <div>
          <Button type="primary" onClick={() => setShowModal(true)}>
            Add New
          </Button>
        </div>
      </div>

      {/* Transactions Table */}
      {viewType === "table" && (
        <div className="content">
          <Table columns={columns} dataSource={allTransactions} />
        </div>
      )}

      {/* Analytics View */}
      {viewType === "analytics" && (
        <div className="content">
          <h3>Analytics Placeholder</h3>
          {/* You can later integrate charts here using recharts or chart.js */}
        </div>
      )}

      {/* Add Transaction Modal */}
      <Modal
        title="Add Transaction"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Amount"
            name="amount"
            rules={[{ required: true, message: "Please enter the amount!" }]}
          >
            <Input type="number" placeholder="Enter amount" />
          </Form.Item>

          <Form.Item
            label="Type"
            name="type"
            rules={[{ required: true, message: "Please select type!" }]}
          >
            <Select placeholder="Select transaction type">
              <Option value="income">Income</Option>
              <Option value="expense">Expense</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Category" name="category">
            <Select placeholder="Select category">
              <Option value="salary">Salary</Option>
              <Option value="tip">Tip</Option>
              <Option value="project">Project</Option>
              <Option value="food">Food</Option>
              <Option value="bills">Bills</Option>
              <Option value="entertainment">Entertainment</Option>
              <Option value="medical">Medical</Option>
              <Option value="tax">Tax</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Date"
            name="date"
            rules={[{ required: true, message: "Please select a date!" }]}
          >
            <Input type="date" />
          </Form.Item>

          <Form.Item label="Reference" name="reference">
            <Input type="text" placeholder="Optional reference" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: "Please enter description!" }]}
          >
            <Input type="text" placeholder="Enter description" />
          </Form.Item>

          <div className="d-flex justify-content-end">
            <Button type="primary" htmlType="submit">
              SAVE
            </Button>
          </div>
        </Form>
      </Modal>
    </Layout>
  );
};

export default HomePage;
