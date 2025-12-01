import React, { useState,useEffect } from "react";
import { Form, Input, message, Spin } from "antd";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const { data } = await axios.post("/api/v1/users/login", values);
      setLoading(false);

      if (data.success) {
        message.success("Login Successful!");
        localStorage.setItem("user", JSON.stringify(data.user));
        form.resetFields();
        navigate("/");
      } else {
        message.error(data.message || "Login failed!");
      }
    } catch (error) {
      setLoading(false);
      message.error(
        error.response?.data?.message || "Login failed! Check credentials."
      );
    }
  };

  useEffect(() => {
      if (localStorage.getItem("user")) {
        navigate("/");
      }
      }, [navigate]);

  return (
    <div className="register-page" style={{ maxWidth: "400px", margin: "50px auto" }}>
      <Spin spinning={loading} tip="Logging in...">
        <Form form={form} layout="vertical" onFinish={submitHandler} autoComplete="off">
          <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Login</h1>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter your email!" },
              { type: "email", message: "Enter a valid email!" },
            ]}
          >
            <Input placeholder="Email" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please enter your password!" }]}
          >
            <Input.Password placeholder="Password" />
          </Form.Item>

          <div className="d-flex justify-content-between align-items-center">
            <Link to="/register">Not a user? Register here</Link>
            <button type="submit" className="btn btn-primary ms-auto">Login</button>
          </div>
        </Form>
      </Spin>
    </div>
  );
};

export default Login;
