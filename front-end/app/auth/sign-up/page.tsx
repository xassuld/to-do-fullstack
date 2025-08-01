"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "../../../services/api";

const validDomains = ["gmail.com", "yahoo.com", "outlook.com", "icloud.com", "hotmail.com"];

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const validateEmail = (value: string) => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+)$/;
    const match = value.match(emailPattern);
    if (!match) return "Please enter a valid email address.";
    const domain = value.split("@")[1];
    if (!validDomains.includes(domain)) {
      return "Email must be a valid provider (e.g., @gmail.com, @yahoo.com).";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const emailValidation = validateEmail(email);
    setEmailError(emailValidation);
    if (emailValidation) return;
    if (password.length < 8) {
      setError("Password must be longer than 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      const res = await signUp(email, password);
      if (res.token && res.email) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("userEmail", res.email);
        setSuccess("Sign up successful!");
        setIsTransitioning(true);
        setTimeout(() => router.push("/todo"), 800);
      } else {
        setError(res.error || "Sign up failed");
      }
    } catch (err) {
      setError("Sign up failed");
    }
  };

  return (
    <main style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '80vh',
      opacity: isTransitioning ? 0 : 1,
      transform: isTransitioning ? 'translateY(-20px) scale(0.95)' : 'translateY(0) scale(1)',
      transition: 'opacity 0.6s ease-out, transform 0.6s ease-out'
    }}>
      <h1 style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>Join the To-Do Community! 🚀</h1>
      <p style={{ fontSize: '1.1rem', marginBottom: '2rem', color: '#555' }}>
        Create your account to start organizing your tasks and achieving your goals.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '300px', width: '100%', maxWidth: '350px' }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => {
            setEmail(e.target.value);
            setEmailError("");
          }}
          style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem' }}
          required
        />
        {emailError && <div style={{ color: 'red', fontSize: '0.98rem', marginTop: '-0.5rem', marginBottom: '-0.5rem' }}>{emailError}</div>}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem' }}
          required
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem' }}
          required
        />
        {error && <div style={{ color: 'red', fontSize: '0.98rem', marginBottom: '-0.5rem' }}>{error}</div>}
        {success && <div style={{ color: 'green', fontSize: '0.98rem', marginBottom: '-0.5rem' }}>{success}</div>}
        <button type="submit" style={{ padding: '0.75rem', background: '#000', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' }}>
          Sign Up
        </button>
      </form>
      <div style={{ marginTop: '2rem', fontSize: '0.95rem', color: '#888' }}>
        Already have an account? <a href="/auth/sign-in" style={{ color: '#000', textDecoration: 'underline' }}>Sign in here</a>
      </div>
    </main>
  );
}