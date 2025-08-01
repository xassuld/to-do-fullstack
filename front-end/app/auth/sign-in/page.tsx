"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "../../../services/api";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    try {
      const res = await signIn(email, password);
      if (res.token && res.email) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("userEmail", res.email);
        setSuccess("Sign in successful!");
        setIsTransitioning(true);
        setTimeout(() => router.push("/todo"), 800);
      } else {
        setError(res.error || "Sign in failed");
      }
    } catch (err) {
      setError("Sign in failed");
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
      <h1 style={{ fontSize: '2.2rem', marginBottom: '1rem' }}>Welcome Back! 👋</h1>
      <p style={{ fontSize: '1.1rem', marginBottom: '2rem', color: '#555' }}>
        Sign in to access your to-do list and keep your productivity on track.
      </p>
      <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '300px', width: '100%', maxWidth: '350px' }} onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem' }} />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '0.75rem', borderRadius: '6px', border: '1px solid #ccc', fontSize: '1rem' }} />
        <button type="submit" style={{ padding: '0.75rem', background: '#000', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' }}>
          Sign In
        </button>
      </form>
      <div style={{ marginTop: '2rem', fontSize: '0.95rem', color: '#888' }}>
        New here? <a href="/auth/sign-up" style={{ color: '#000', textDecoration: 'underline' }}>Create an account</a>
      </div>
    </main>
  );
}