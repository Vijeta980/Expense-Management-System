import React, { useState,useEffect } from "react";
import { Form, Input, message, Spin } from "antd";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const submitHandler = async (values) => {
    try {
      setLoading(true);
      const { data } = await axios.post("/api/v1/users/register", values);
      setLoading(false);

      if (data.success) {
        message.success("Registration Successful!");
        form.resetFields();
        navigate("/login");
      } else {
        message.error(data.message || "Registration failed!");
      }
    } catch (error) {
      setLoading(false);
      message.error(
        error.response?.data?.message || "Registration failed! Try again."
      );
    }
  };

  //prevent for login user
  useEffect(() => {
    if (localStorage.getItem("user")) {
      navigate("/");
    }
    }, [navigate]);

  return (
    <div className="register-page" style={{ maxWidth: "400px", margin: "50px auto" }}>
      <Spin spinning={loading} tip="Registering...">
        <Form form={form} layout="vertical" onFinish={submitHandler} autoComplete="off">
          <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Register</h1>

          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Enter your name!" }]}
          >
            <Input placeholder="Name" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Enter your email!" },
              { type: "email", message: "Enter a valid email!" },
            ]}
          >
            <Input placeholder="Email" />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Enter your password!" }]}
          >
            <Input.Password placeholder="Password" />
          </Form.Item>

          <div className="d-flex justify-content-between align-items-center">
            <Link to="/login">Already registered? Login</Link>
            <button type="submit" className="btn btn-primary ms-auto">Register</button>
          </div>
        </Form>
      </Spin>
    </div>
  );
};

export default Register;
