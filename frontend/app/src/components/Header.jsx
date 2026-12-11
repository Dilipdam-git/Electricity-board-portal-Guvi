
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LinkContainer } from "react-router-bootstrap";

function Header() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(() =>
  JSON.parse(sessionStorage.getItem("userData") || "null")

  );

  useEffect(() => {
    const handleStorageChange = () => {
  setUserData(
    JSON.parse(sessionStorage.getItem("userData") || "null")
  );
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("authChanged", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("authChanged", handleStorageChange);
    };
  }, []);

  const logoutHandler = () => {
    sessionStorage.removeItem("userData");
    setUserData(null);
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg bg-primary" data-bs-theme="dark">
      <div className="container-fluid">
        <LinkContainer to="/">
          <Link className="navbar-brand text-white">
            Electricity Board
          </Link>
        </LinkContainer>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarColor01"
          aria-controls="navbarColor01"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarColor01">
          <ul className="navbar-nav me-auto">
            {userData && (
              <>
                <li className="nav-item">
                  <LinkContainer to="/">
                    <Link className="nav-link text-white">Home</Link>
                  </LinkContainer>
                </li>

                <li className="nav-item">
                  <LinkContainer to="/StatisticsCollection/">
                    <Link className="nav-link text-white">
                      Dashboard Statistics
                    </Link>
                  </LinkContainer>
                </li>
              </>
            )}
          </ul>

          {userData && (
            <button
              className="btn btn-outline-light"
              onClick={logoutHandler}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Header;
