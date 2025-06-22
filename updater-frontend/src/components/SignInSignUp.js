import React, { useState } from 'react';
import './SignInSignUp.css';
import emailjs from '@emailjs/browser';
const SignInSignUp = ({ onAccess }) => {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({
    first: '', middle: '', last: '',
    email: '', password: '', confirm: ''
  });
  const [strength, setStrength] = useState('');

  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name === 'password') {
      const val = e.target.value;
      const strong = val.length > 8 && /[A-Z]/.test(val) && /[0-9]/.test(val);
      const medium = val.length > 6 && /[a-zA-Z]/.test(val);
      setStrength(strong ? 'Strong' : medium ? 'Medium' : 'Weak');
    }
  };
   // ✅ Function to send confirmation email using EmailJS
  const sendConfirmationEmail = (form) => {
    const templateParams = {
      user_name: `${form.first} ${form.middle} ${form.last}`.trim(),
      user_email: form.email,
    };

    emailjs.send('service_zh0nz6a', 'template_oyv9sal', templateParams, 'z6D2UTd1mJ4Bo4YDt')
      .then((response) => {
        console.log('✅ Confirmation email sent!', response.status, response.text);
        alert(`Verification email sent to ${form.email}. Please check your inbox.`);
      })
      .catch((err) => {
        console.error('❌ Failed to send email:', err);
        alert('Failed to send confirmation email.');
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isNew) {
      if (form.password !== form.confirm) return alert('Passwords do not match!');
      localStorage.setItem(form.email, JSON.stringify(form));
      sendConfirmationEmail(form);
      setIsNew(false);
    } else {
      const stored = JSON.parse(localStorage.getItem(form.email));
      if (stored?.password === form.password) {
        localStorage.setItem("currentEmail", form.email); // ✅ Store current email for admin match
        onAccess();
      } else {
        alert('Invalid credentials.');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("currentEmail");
    window.location.reload();
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-box">
        <h2>{isNew ? 'Create Account' : 'Welcome Back'}</h2>
        {isNew && (
          <>
            <div className="name-row">
              <input name="first" placeholder="First Name" onChange={updateForm} required />
              <input name="middle" placeholder="Middle" onChange={updateForm} />
              <input name="last" placeholder="Last Name" onChange={updateForm} required />
            </div>
          </>
        )}
        <input type="email" name="email" placeholder="Email" onChange={updateForm} required />
        <input type="password" name="password" placeholder="Password" onChange={updateForm} required />
        {isNew && (
          <>
            <div className={`strength strength-${strength.toLowerCase()}`}>
              Password strength: {strength || 'N/A'}
            </div>
            <input type="password" name="confirm" placeholder="Confirm Password" onChange={updateForm} required />
          </>
        )}
        <button type="submit">{isNew ? 'Sign Up' : 'Sign In'}</button>
        <p className="toggle-text">
          {isNew ? 'Already have an account?' : 'New here?'}{" "}
          <span onClick={() => setIsNew(!isNew)} className="toggle-link">
            {isNew ? 'Sign In' : 'Sign Up'}
          </span>
        </p>
        {!isNew && <p className="forgot-text">Forgot password?</p>}
        {!isNew && (
          <p className="logout-text">
            <span onClick={handleLogout} className="logout-link">Logout</span>
          </p>
        )}
      </form>
    </div>
  );
};

export default SignInSignUp;



