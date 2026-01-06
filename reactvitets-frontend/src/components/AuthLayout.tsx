import { type ReactNode } from "react";
import "../styles/AuthLayout.css";

interface Props {
  left: ReactNode;
  right: ReactNode;
}

const AuthLayout = ({ left, right }: Props) => {
  return (
    <div className="auth-container">
      <div className="auth-left">{left}</div>
      <div className="auth-right">{right}</div>
    </div>
  );
};

export default AuthLayout;
