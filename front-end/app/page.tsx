// This file will contain the Auth Choice page where users choose to sign up or sign in.
// Add your navigation logic here.

import Link from 'next/link';

export default function HomePage() {
  return (
    <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Welcome to Your To-Do App! 🎉</h1>
      <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
        Organize your tasks, boost your productivity, and achieve your goals.<br />
        Get started by creating an account or signing in below.
      </p>
      <div style={{ display: 'flex', gap: '1.5rem' }}>
        <Link href="/auth/sign-up" style={{ padding: '0.75rem 1.5rem', background: '#000', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>Sign Up</Link>
        <Link href="/auth/sign-in" style={{ padding: '0.75rem 1.5rem', background: '#fff', color: '#000', border: '2px solid #000', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>Sign In</Link>
      </div>
      <div style={{ marginTop: '2.5rem', fontSize: '1rem', color: '#555', letterSpacing: '1px' }}>
        Created by Hassuld
      </div>
    </main>
  );
}