'use client'

import React, { JSX, useEffect, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify';
import { Api, authSession, helpFunctions, sessionApi } from '@/app/Api'
import Profil from './Profil'
import Analiz from './Analiz';
import Admin from './Admin';
import Device from './Device';
import Change from './Change';
import Staff from './Staff';
import Control from './Control';
import Part from './Part';
import NoCame from './NoCame';
import AllStaff from './AllStaff';
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;

export default function Dashboard() {
  const [isOpen, setIsOpen] = useState<boolean>(true)
  const [pages, setPages] = useState<any>(null)
  const [errortext, seterrortext] = useState<string>('')
  const [links, Links] = useState<string>('')
  const [successtext, setsuccesstext] = useState<string>('')
  const [userlevels, setUserlevel] = useState<string>('')
  const [st_s, st_statistika] = useState<string>('')
  const [st_st, st_staff] = useState<string>('')
  const [st_de, st_device] = useState<string>('')
  const [st_ch, st_change] = useState<string>('')
  const [st_ba, st_bag] = useState<string>('')
  const [checking, setchecking] = useState<boolean>(false)
  
  const getComponentPage = (page: string) => {
    const pageComponents: Record<string, JSX.Element> = {
      analiz: <Analiz setPagesFn={setPagesFn}/>,
      staff: <Staff />,
      admin: <Admin />,
      device: <Device />,
      change: <Change />,
      profil: <Profil />,
      control: <Control />,
      part: <Part />,
      nocame: <NoCame />,
      allstaff: <AllStaff />
    };
    return pageComponents[page]
  }

  const getPage = () => {
    const page = localStorage.getItem("page") || "";
    const pageComponent = getComponentPage(page)
    setPages(pageComponent);
  };

  const setPagesFn = (type: string) => {
    localStorage.setItem("page", type)
    Links(type)
    getPage()
  };

  const toggleSidebar = () => {
    isOpen ? setIsOpen(false) : setIsOpen(true);
  };

  const logaut = () => {
    helpFunctions.logout("deviceData");
  };

  const auth = async () => {
    const response = await Api.authToken("checkking_auth");
    if (response && response.data.statusCode === 200) {
      nextAuth();
    } else {
      helpFunctions.logout("deviceData");
      return;
    }
  };

  const nextAuth = async () => {
    const allowedRoles = ["Super", "Admin"];
    const sessionlevel = helpFunctions.getItems("userlevel") || '';
    const userlevel = helpFunctions.decrypted_sha256(sessionlevel);
    setUserlevel(userlevel)
    if (!userlevel || !allowedRoles.includes(userlevel)) {
      toast.error("Nomalum foydalanuchi ekaningiz aniqlandi.", {
        position: "top-right",
      });
      helpFunctions.logout("deviceData");
      return;
    }

    const response = await Api.authToken(
      userlevel === "Super" ? "auth" : "admin/auth"
    );
    if (response && response.data.statusCode === 200) {
        const items = response.data.items;
        if (items.status === "Super") {
          setchecking(true);
          const id = helpFunctions.encrypted_sha256(items.id);
          const status = helpFunctions.encrypted_sha256(items.status);
          helpFunctions.storage("id", id);
          helpFunctions.storage("userlevel", status);
          getDevice(id);
          const p = localStorage.getItem("page") || 'analiz'
          setPagesFn(p);
          return;
        }
        if (items.status === "Admin") {
          setchecking(true);

          st_statistika(items.statistika);
          st_staff(items.staff);
          st_device(items.device);
          st_change(items.change);
          st_bag(items.bag);
          
          const id = helpFunctions.encrypted_sha256(items.superId);
          const status = helpFunctions.encrypted_sha256(items.status);
          helpFunctions.storage("id", id);
          helpFunctions.storage("userlevel", status);
          getDevice(id);
          const p = localStorage.getItem("page") || ''
          setPagesFn(p);
          return;
        }
      }
  };

  const getDevice = async (id1: any = "") => {
    const id = helpFunctions.decrypted_sha256(id1);
    const response = await Api.show("device/get/", id);
    if (response && response.data.statusCode === 200) {
      helpFunctions.storage("deviceData", JSON.stringify(response.data.items));
      await handleLogin();
    }
  };

  const handleLogin = async () => {
    const { deviceData } = authSession();
    const result = await sessionApi.capabilities(
      { deviceData },
      "capabilities"
    );
    if (result && result.statusCode === 200) {
      helpFunctions.storage("deviceRespons", JSON.stringify(result.items));
      seterrortext("");
      setsuccesstext("Qurulmalarga muvaffaqiyatli ulandi!");
      helpFunctions.storage("DeviceAuth", "true");
      intervalTime();
    } else {
      setsuccesstext("");
      intervalTime();
      helpFunctions.storage("DeviceAuth", "false");
      return seterrortext("Qurulmalarga ulanishda muammo bor?");
    }
  };

  const check_token = async () => {
    const response = await Api.authToken("checkking_auth");
    return response && response.data.statusCode !== 200 ? helpFunctions.logout("deviceData") : null
  }

  const interval = async () => {
    check_token()
    const { deviceData } = authSession();
    const device = helpFunctions.getItems('deviceRespons');
    const deviceRespons = device ? JSON.parse(device) : []
    if (deviceData && deviceRespons) {
      const result = await sessionApi.intervalFn({ deviceData, deviceRespons },"intervalTime");      
      if (!result || result.statusCode !== 200) {
        setsuccesstext("");
        helpFunctions.storage("DeviceAuth", "false");
        seterrortext("Qurulmalarga ulanishda muammo bor?");
        const superId = helpFunctions.getItems("id");
        getDevice(superId);
      } else {
        seterrortext("");
        helpFunctions.storage("DeviceAuth", "true");
        setsuccesstext("Qurulmalarga muvaffaqiyatli ulandi!");
      }
    } else {
      const superId = helpFunctions.getItems("id");
      getDevice(superId);
    }
  };

  const intervalTime = () => {
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    }
    heartbeatInterval = setInterval(() => {
      interval();
    }, 20000);
  };

  useEffect(() => {
    auth();
    return () => {
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }
    };
  }, []);

    
  const dataLink = () => {
    return (<ul className="nav flex-column">
     { 
      st_s === '1' ? 
      <li className="nav-item c-p">
        <p className="nav-link t-c" style={links === "analiz" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('analiz' )}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-graph-up-arrow mx-2" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5"/>
          </svg>
        Statistika </p>
      </li> : null
    }
    {
      st_st === '1' ?
      <li className="nav-item c-p">
        <p className="nav-link t-c" style={links === "staff" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('staff')}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-people-fill mx-2" viewBox="0 0 16 16">
            <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
          </svg>
        Xodimlarni </p>
      </li> : null
    }
    {
      st_de === '1' ?
      <li className="nav-item c-p">
        <p className="nav-link t-c" style={links === "device" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('device')}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-cpu mx-2" viewBox="0 0 16 16">
            <path d="M5 0a.5.5 0 0 1 .5.5V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2A2.5 2.5 0 0 1 14 4.5h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14a2.5 2.5 0 0 1-2.5 2.5v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14A2.5 2.5 0 0 1 2 11.5H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2A2.5 2.5 0 0 1 4.5 2V.5A.5.5 0 0 1 5 0m-.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zM5 6.5A1.5 1.5 0 0 1 6.5 5h3A1.5 1.5 0 0 1 11 6.5v3A1.5 1.5 0 0 1 9.5 11h-3A1.5 1.5 0 0 1 5 9.5zM6.5 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
          </svg>
        Qurulma</p>
      </li> : null
    }
    {
      st_ch === '1' ?
      <li className="nav-item c-p">
        <p className="nav-link t-c" style={links === "change" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('change')}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-alarm mx-2" viewBox="0 0 16 16">
            <path d="M8.5 5.5a.5.5 0 0 0-1 0v3.362l-1.429 2.38a.5.5 0 1 0 .858.515l1.5-2.5A.5.5 0 0 0 8.5 9z"/>
            <path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07a7.001 7.001 0 0 0-3.273 12.474l-.602.602a.5.5 0 0 0 .707.708l.746-.746A6.97 6.97 0 0 0 8 16a6.97 6.97 0 0 0 3.422-.892l.746.746a.5.5 0 0 0 .707-.708l-.601-.602A7.001 7.001 0 0 0 9 2.07V1h.5a.5.5 0 0 0 0-1zm1.038 3.018a6 6 0 0 1 .924 0 6 6 0 1 1-.924 0M0 3.5c0 .753.333 1.429.86 1.887A8.04 8.04 0 0 1 4.387 1.86 2.5 2.5 0 0 0 0 3.5M13.5 1c-.753 0-1.429.333-1.887.86a8.04 8.04 0 0 1 3.527 3.527A2.5 2.5 0 0 0 13.5 1"/>
          </svg>
        Smen</p>
      </li> : null
    }
    {
      st_ba === '1' ?
      <li className="nav-item c-p">
        <p className="nav-link t-c" style={links === "part" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('part')}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen mx-2" viewBox="0 0 16 16">
            <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
          </svg>
          Jarima
        </p>
      </li> : null
    }
    </ul>)
  }

  return (
     <div className="d-flex">
      <ToastContainer
        position="top-center"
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
      <div style={isOpen ? { width: '240px', display: 'block'} : {display: 'none'}}></div>
      <div
        className="p-3 s-b shadow bg-white fixed-top"
        style={isOpen ? { width: '240px', display: 'block'} : {display: 'none'}}
      >
        <h4 className="mb-4 mx-3 text-lg fs-3 fw-bold t-title">Nazorat.uz</h4>
        {
        userlevels === "Super" ?
        (<ul className="nav flex-column">
            <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "analiz" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('analiz')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-graph-up-arrow mx-2" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5"/>
                </svg>
              Statistika </p>
            </li>
            <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "staff" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('staff')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-people-fill mx-2" viewBox="0 0 16 16">
                  <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
                </svg>
              Xodimlarni </p>
            </li>
            {/* <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "admin" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('admin')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-ui-checks mx-2" viewBox="0 0 16 16">
                  <path d="M7 2.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zM2 1a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 8a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2zm.854-3.646a.5.5 0 0 1-.708 0l-1-1a.5.5 0 1 1 .708-.708l.646.647 1.646-1.647a.5.5 0 1 1 .708.708zm0 8a.5.5 0 0 1-.708 0l-1-1a.5.5 0 0 1 .708-.708l.646.647 1.646-1.647a.5.5 0 0 1 .708.708zM7 10.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zm0-5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 8a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5"/>
                </svg>
              Nazoratchilar </p>
            </li> */}
            <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "device" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('device')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-cpu mx-2" viewBox="0 0 16 16">
                  <path d="M5 0a.5.5 0 0 1 .5.5V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2A2.5 2.5 0 0 1 14 4.5h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14a2.5 2.5 0 0 1-2.5 2.5v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14A2.5 2.5 0 0 1 2 11.5H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2A2.5 2.5 0 0 1 4.5 2V.5A.5.5 0 0 1 5 0m-.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zM5 6.5A1.5 1.5 0 0 1 6.5 5h3A1.5 1.5 0 0 1 11 6.5v3A1.5 1.5 0 0 1 9.5 11h-3A1.5 1.5 0 0 1 5 9.5zM6.5 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
                </svg>
              Qurulma</p>
            </li>
            <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "change" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('change')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-alarm mx-2" viewBox="0 0 16 16">
                  <path d="M8.5 5.5a.5.5 0 0 0-1 0v3.362l-1.429 2.38a.5.5 0 1 0 .858.515l1.5-2.5A.5.5 0 0 0 8.5 9z"/>
                  <path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07a7.001 7.001 0 0 0-3.273 12.474l-.602.602a.5.5 0 0 0 .707.708l.746-.746A6.97 6.97 0 0 0 8 16a6.97 6.97 0 0 0 3.422-.892l.746.746a.5.5 0 0 0 .707-.708l-.601-.602A7.001 7.001 0 0 0 9 2.07V1h.5a.5.5 0 0 0 0-1zm1.038 3.018a6 6 0 0 1 .924 0 6 6 0 1 1-.924 0M0 3.5c0 .753.333 1.429.86 1.887A8.04 8.04 0 0 1 4.387 1.86 2.5 2.5 0 0 0 0 3.5M13.5 1c-.753 0-1.429.333-1.887.86a8.04 8.04 0 0 1 3.527 3.527A2.5 2.5 0 0 0 13.5 1"/>
                </svg>
              Vaqtni sozlash</p>
            </li>
            {/* <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "part" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('part')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen mx-2" viewBox="0 0 16 16">
                <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
              </svg>
              Jarima
            </p>
            </li> */}
            <li className="nav-item c-p">
              <p className="nav-link t-c" style={links === "profil" ? {backgroundColor: '#f0f0f0'} : {}} onClick={() => setPagesFn('profil')}>
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" className="bi bi-person-circle mx-2" viewBox="0 0 16 16">
                  <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                  <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                </svg>
              Profil</p>
            </li>
          </ul>) : null
        }
      </div>
      <div className="flex-grow-1 ">
        <div className="container-fluid w-100 d-flex p-2 b-sh bg-white">
          <a className="navbar-brand c-p fs-4 border px-2 t-menu" onClick={() =>toggleSidebar()}>
            ☰
          </a>
          <div className="ms-auto text-end">
            {checking ? (
              <p
                className="mx-3 fw-bold text-xl ms-auto text-end"
                style={{
                  ...(successtext ? { color: "green" } : { color: "red", animation: "blinkFade 1s infinite" }),
                  transition: "all 0.3s ease",
                  position: 'relative',
                  top: '6px',
                  fontSize: '12px'
                }}
              >
                {successtext || errortext}
                <style>
                  {`
                    @keyframes blinkFade {
                      0% { opacity: 1; text-shadow: 0 0 0px red; }
                      50% { opacity: 0.5; text-shadow: 0 0 8px red; }
                      100% { opacity: 1; text-shadow: 0 0 0px red; }
                    }
                  `}
                </style>
              </p>
            ) : null}
          </div>
          <span className="c-p t-c px-3 pt-2 pb-2 border rounded shadow" onClick={() => logaut()}>
            Chiqish
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" className="bi bi-box-arrow-right mx-2" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"/>
              <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>
            </svg>
          </span>
        </div>
        <div className="px-3" style={{ height: '700px', overflowY: 'auto' }}>
          {pages}
        </div>
      </div>
    </div>
  )
}
