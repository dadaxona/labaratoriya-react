'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'

export default function Profil() {
  const [getdata, setData] = useState<any[]>([])
  const [getdelid, setDelId] = useState<string>('')

  const [id, setId] = useState<string>('')
  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [geterror8, setError8] = useState<string>('')
  const [geterror9, setError9] = useState<string>('')

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const openBtnRef = useRef<HTMLAnchorElement>(null)
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)

  const getData = async () => {
    const res = await Api.authTokenGet('super/get')
    if (res && res.data.statusCode === 200) {
      setData(res.data.items)
    }
  }

  const clearState = () => {
    clearError()
    setId('')
    setLogin('')
    setPassword('')
  }

  const clearError = () => {
    setError8('')
    setError9('')
  }

  const eddite = (item: any) => {
    clearError()
    setId(item.id)
    setLogin(item.login)
    setPassword(item.password)
    openBtnRef.current?.click()
  }

  const delet = async (item: any) => {
    setDelId(item.id)
    openBtnRef2.current?.click()
  }

  const sendDelete = async () => {
    const res = await Api.delete('super/delete/', getdelid)
    if (res && res.data.statusCode === 200) {
      openBtnRef2.current?.click()
      setDelId('')
      topRight('ok')
      logaut()
    } else {
      topRight('no')
    }
  }
  const logaut = () => {
    helpFunctions.logout('WebSession_34B6851DDD');
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!login) {
      setError8('Login yozing!')
    }
    if (!password) {
      setError9('Parol kiriting!')
    }
    if (login && password) {
      await sendApi({
        login,
        password
      })
    }
  };

  const topRight = (status: string) => {
    if (status === 'ok') {
      toast.success('Muvaffaqiyatli bajarildi.', {
        position: 'top-center',
      });
    } else {
      toast.error('Muvaffaqiyatsiz yakunlandi.', {
        position: 'top-center',
      });
    }
  };

  const sendApi = async (obj: object) => {
    const res = await Api.put(obj, 'super/update/', id)
    if (res && res.data.statusCode === 200) {
      logaut()
      await getData()
      clearState()
      topRight('ok')
      openBtnRef.current?.click()
    } else {
      setError8('Bunday login mavjud!')
      topRight('no')
    }
  }

  useEffect(() => {
    getData()
  }, [])

  return (
    <div>
      <h3 className='t-title mt-3'>Profil.</h3>
      <a
        ref={openBtnRef}
        data-bs-toggle="offcanvas"
        href="#offcanvasExample"
        role="button"
        aria-controls="offcanvasExample"
      >
      </a>

      <table className="w-100 shadow rounded bg-white">
        <thead className='t-title border-bottom'>
          <tr>
            <th className="p-3">ID</th>
            <th>Login</th>
            <th>Password</th>
            <th>Tahrirlash</th>
          </tr>
        </thead>
        <tbody>
          {getdata.length > 0 &&
          getdata.map((item: any, index: number) => (
            <tr className='t-c c-p border-bottom' key={index}>
              <td className='p-3'>{item?.id}</td>
              <td>{item?.login}</td>
              <td>{item?.password}</td>
              <td>
                <span
                  className='c-p t-c px-3 pt-2 pb-2 border border-success rounded mx-2 text-success'
                  onClick={() => eddite(item)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen" viewBox="0 0 16 16">
                  <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
                </svg>
                </span>
                <span
                  className='c-p t-c px-3 pt-2 pb-2 border border-danger rounded text-danger'
                  onClick={() => delet(item)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash" viewBox="0 0 16 16">
                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                    <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                  </svg>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="offcanvasExample"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title t-title" id="offcanvasExampleLabel">
            Anketa
          </h5>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="login" className="form-label t-title">
                Login
              </label>
              <input
                type="text"
                className="form-control"
                id="login"
                placeholder="Login"
                value={login}
                onChange={(e) => {
                  setError8('')
                  setLogin(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror8}</p>
            </div>
            <div className="mb-3">
              <label htmlFor="password" className="form-label t-title">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                id="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setError9('')
                  setPassword(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror9}</p>
            </div>
            <button type="submit" className="form-control c-p t-c px-3 pt-2 pb-2 border border-primary rounded bg-button">
              Yangilash
            </button>
          </form>
        </div>
      </div>


      <a
        ref={openBtnRef2}
        data-bs-toggle="offcanvas"
        href="#offcanvasExample1"
        role="button"
        aria-controls="offcanvasExample1"
      >
      </a>
    <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="offcanvasExample1"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title t-title" id="offcanvasExampleLabel">
            O'chirish
          </h5>
        </div>
        <p className="text-center mt-5 t-menu">
          <strong>Siz profilinggizni o'chirmoqchimisiz ?</strong>
        </p>
        <hr />
        <div className="offcanvas-body d-flex justify-content-center align-items-center">
           <a
            className="btn form-control c-p text-danger fw-bold px-3 pt-2 pb-2 border border-danger rounded me-2"
            type="button"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            href="#offcanvasExample1"
          >Yo'q</a>
          <button className="form-control c-p t-c px-3 pt-2 pb-2 border border-primary rounded me-2" onClick={() => sendDelete()}>
            Ha
          </button>
        </div>
      </div>
    </div>
  )
}
