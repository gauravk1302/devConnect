"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerSchema, type RegisterInput } from '@/lib/validators/auth'

const inputStyle = {
  width: "100%",
  backgroundColor: "#000000",
  border: "1px solid #2A2A3A",
  borderRadius: "10px",
  padding: "11px 14px",
  fontSize: "14px",
  color: "#FFFFFF",
  outline: "none",
  boxSizing: "border-box" as const,
};

const getStrength = (p: string) => {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};

const strengthColors = ["#E24B4A", "#EF9F27", "#F5E827", "#22C55E"];
const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterInput & { confirmPassword: string }>(
    {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  );
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const update =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      setFieldErrors((fe) => ({ ...fe, [field]: "" }));
      setError("");
    };

  const strength = getStrength(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: "Passwords do not match" });
      return;
    }

    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.issues.forEach((e) => {
        if (e.path && e.path[0]) errs[e.path[0] as string] = e.message;
      });
      setFieldErrors(errs);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.message || "Registration failed");
        return;
      }

      localStorage.setItem("accessToken", data.data.accessToken);
      localStorage.setItem("refreshToken", data.data.refreshToken);
      router.push("/feed");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.target.style.borderColor = "#F5E827");
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    (e.target.style.borderColor = fieldErrors[e.target.name]
      ? "#E24B4A"
      : "#2A2A3A");

  const fields = [
    { name: "firstName", label: "First name", placeholder: "John" },
    { name: "lastName", label: "Last name", placeholder: "Doe" },
    {
      name: "username",
      label: "Username",
      placeholder: "johndoe",
      fullWidth: true,
    },
    {
      name: "email",
      label: "Email address",
      placeholder: "john@example.com",
      type: "email",
      fullWidth: true,
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#000000",
        display: "flex",
        fontFamily: "sans-serif",
        flexWrap: "wrap",
      }}
    >
      {/* Left Side: Illustration */}
      <div
        style={{
          flex: "1 1 50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          boxSizing: "border-box",
        }}
      >
        <img
          src="/register.svg"
          alt="Register Graphic"
          style={{ width: "100%", maxWidth: "500px", height: "auto" }}
        />
      </div>

      {/* Right Side: Form */}
      <div
        style={{
          flex: "1 1 50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1rem",
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: "100%", maxWidth: "480px" }}>
          <h1
            style={{
              fontSize: "22px",
              fontWeight: 500,
              color: "#FFFFFF",
              marginBottom: "6px",
            }}
          >
            Create your account
          </h1>
          <p
            style={{ fontSize: "14px", color: "#A1A1AA", marginBottom: "2rem" }}
          >
            Join thousands of developers building in public.
          </p>

          <div
            style={{
              backgroundColor: "#000000",
              border: "1px solid #2A2A3A",
              borderRadius: "16px",
              padding: "2rem",
            }}
          >
            {/* OAuth */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                marginBottom: "1.5rem",
              }}
            >
              {[
                {
                  label: "Google",
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      width="16px"
                      height="16px"
                    >
                      <path
                        fill="#FFC107"
                        d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
                      />
                      <path
                        fill="#FF3D00"
                        d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
                      />
                      <path
                        fill="#4CAF50"
                        d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
                      />
                      <path
                        fill="#1976D2"
                        d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
                      />
                    </svg>
                  ),
                },
                {
                  label: "GitHub",
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="16px"
                      height="16px"
                      fill="#FFFFFF"
                    >
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  ),
                },
              ].map(({ label, icon }) => (
                <button
                  key={label}
                  type="button"
                  style={{
                    backgroundColor: "#0A0A0A",
                    border: "1px solid #2A2A3A",
                    borderRadius: "10px",
                    padding: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                    fontSize: "14px",
                    color: "#FFFFFF",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.borderColor = "#F5E827")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.borderColor = "#2A2A3A")
                  }
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "1.5rem",
              }}
            >
              <div
                style={{ flex: 1, height: "1px", backgroundColor: "#2A2A3A" }}
              />
              <span style={{ fontSize: "12px", color: "#A1A1AA" }}>
                or register with email
              </span>
              <div
                style={{ flex: 1, height: "1px", backgroundColor: "#2A2A3A" }}
              />
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: "#1A0505",
                  border: "1px solid #E24B4A",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  fontSize: "13px",
                  color: "#E24B4A",
                  marginBottom: "1rem",
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Name row */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                  marginBottom: "1rem",
                }}
              >
                {fields.slice(0, 2).map((field) => (
                  <div key={field.name}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: 500,
                        color: "#A1A1AA",
                        marginBottom: "6px",
                      }}
                    >
                      {field.label}
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        name={field.name}
                        type="text"
                        required
                        value={(form as any)[field.name]}
                        onChange={update(field.name)}
                        placeholder={field.placeholder}
                        style={{
                          ...inputStyle,
                          borderColor: fieldErrors[field.name]
                            ? "#E24B4A"
                            : "#2A2A3A",
                        }}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                      />
                    </div>
                    {fieldErrors[field.name] && (
                      <p
                        style={{
                          fontSize: "11px",
                          color: "#E24B4A",
                          marginTop: "4px",
                        }}
                      >
                        {fieldErrors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Username + Email */}
              {fields.slice(2).map((field) => (
                <div key={field.name} style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: "12px",
                      fontWeight: 500,
                      color: "#A1A1AA",
                      marginBottom: "6px",
                    }}
                  >
                    {field.label}
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      name={field.name}
                      type={field.type || "text"}
                      required
                      value={(form as any)[field.name]}
                      onChange={update(field.name)}
                      placeholder={field.placeholder}
                      style={{
                        ...inputStyle,
                        borderColor: fieldErrors[field.name]
                          ? "#E24B4A"
                          : "#2A2A3A",
                      }}
                      onFocus={handleFocus}
                      onBlur={handleBlur}
                    />
                  </div>
                  {fieldErrors[field.name] && (
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#E24B4A",
                        marginTop: "4px",
                      }}
                    >
                      {fieldErrors[field.name]}
                    </p>
                  )}
                </div>
              ))}

              {/* Password */}
              <div style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#A1A1AA",
                    marginBottom: "6px",
                  }}
                >
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    name="password"
                    type={showPass ? "text" : "password"}
                    required
                    minLength={8}
                    value={form.password}
                    onChange={update("password")}
                    placeholder="Min. 8 characters"
                    style={{
                      ...inputStyle,
                      paddingRight: "50px",
                      borderColor: fieldErrors.password ? "#E24B4A" : "#2A2A3A",
                    }}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "12px",
                      color: "#A1A1AA",
                      fontWeight: 500,
                    }}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
                {form.password.length > 0 && (
                  <div>
                    <div
                      style={{ display: "flex", gap: "4px", marginTop: "6px" }}
                    >
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          style={{
                            flex: 1,
                            height: "3px",
                            borderRadius: "2px",
                            backgroundColor:
                              i < strength
                                ? strengthColors[strength - 1]
                                : "#2A2A3A",
                            transition: "background-color 0.3s",
                          }}
                        />
                      ))}
                    </div>
                    <p
                      style={{
                        fontSize: "11px",
                        color: strengthColors[strength - 1] || "#A1A1AA",
                        marginTop: "4px",
                      }}
                    >
                      {strength > 0 ? strengthLabels[strength - 1] : ""}
                    </p>
                  </div>
                )}
                {fieldErrors.password && (
                  <p
                    style={{
                      fontSize: "11px",
                      color: "#E24B4A",
                      marginTop: "4px",
                    }}
                  >
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: "1.25rem" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#A1A1AA",
                    marginBottom: "6px",
                  }}
                >
                  Confirm Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    name="confirmPassword"
                    type="password"
                    required
                    value={form.confirmPassword}
                    onChange={update("confirmPassword")}
                    placeholder="Re-enter password"
                    style={{
                      ...inputStyle,
                      borderColor: fieldErrors.confirmPassword
                        ? "#E24B4A"
                        : "#2A2A3A",
                    }}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    style={{
                      fontSize: "11px",
                      color: "#E24B4A",
                      marginTop: "4px",
                    }}
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <p
                style={{
                  fontSize: "12px",
                  color: "#A1A1AA",
                  lineHeight: 1.6,
                  marginBottom: "1.25rem",
                }}
              >
                By creating an account, you agree to our{" "}
                <a
                  href="#"
                  style={{ color: "#F5E827", textDecoration: "none" }}
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="#"
                  style={{ color: "#F5E827", textDecoration: "none" }}
                >
                  Privacy Policy
                </a>
                .
              </p>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  backgroundColor: loading ? "#A89B00" : "#F5E827",
                  color: "#050505",
                  border: "none",
                  borderRadius: "10px",
                  padding: "13px",
                  fontSize: "15px",
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "background-color 0.15s",
                }}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          </div>

          <p
            style={{
              textAlign: "center",
              fontSize: "13px",
              color: "#A1A1AA",
              marginTop: "1.25rem",
            }}
          >
            Already have an account?{" "}
            <Link
              href="/login"
              style={{
                color: "#F5E827",
                textDecoration: "none",
                fontWeight: 500,
              }}
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
