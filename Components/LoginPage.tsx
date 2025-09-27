'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify';

export default function LoginPage() {
  const [login, setLogin] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [rememberMe, setRememberMe] = useState<boolean>(false)
  const auth = async () => {
    const response = await Api.authToken('checkking_auth');
    if (response && response.data.statusCode === 200) {
      return window.location.href = '/dashboard'
    } else {
      sessionStorage.clear()
      return;
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const res = await Api.login({login, password, status: !rememberMe ? 'Super' : 'Admin'}, !rememberMe ? 'login' : 'admin/login');
    if (res && res.data.statusCode === 200) {
      toast.success('Muvaffaqiyatli bajarildi.', {
        position: 'top-right',
      });
      const encryptedAuth: Record<string, string> = {};
      Object.entries(res.data.items).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          encryptedAuth[key] = helpFunctions.encrypted_sha256(value);
        }
      });
      sessionStorage.setItem("auth", JSON.stringify(encryptedAuth));
      sessionStorage.setItem('tokenAuth', res.data.token)
      const keys = helpFunctions.encrypted_sha256(!rememberMe ? "Super" : "Admin");
      sessionStorage.setItem('userlevel', keys)
      window.location.href = '/dashboard'
    } else {
      toast.error('Login yoki parol xato.', {
        position: 'top-right',
      });
    }
  }

  useEffect(() => {
    auth()
  }, [])
  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
      <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
      <div className="card shadow p-4" style={{ width: '100%', maxWidth: '400px' }}>
        <h3 className="text-center mb-4 t-title">Login</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="login" className="form-label t-title">Login</label>
            <input
              type="text"
              className="form-control"
              id="login"
              placeholder="Login"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label t-title">Password</label>
            <input
              type="password"
              className="form-control"
              id="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-3 form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRememberMe(e.target.checked)}
            />
            <label className="form-check-label t-title" htmlFor="rememberMe">Xodimmisiz!</label>
          </div>

          <button type="submit" className="btn btn-primary w-100">Login</button>
        </form>
      </div>
    </div>
  )
}
