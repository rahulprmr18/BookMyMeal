// frontend/src/index.js
import React from 'react';
import ReactDOM from 'react-dom';
import 'react-toastify/dist/ReactToastify.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastContainer } from 'react-toastify';
import { createRoot } from 'react-dom/client'; 
import { Provider } from 'react-redux';
import {store} from './app/store';
import './config';


const root = createRoot(document.getElementById('root')); 

root.render(
  <BrowserRouter>
  <Provider store={store}>
    <App />
    <ToastContainer />
  </Provider>
  </BrowserRouter>
);
