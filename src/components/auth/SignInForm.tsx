import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { validateEmail, validatePassword } from "@/lib/validation";
import { EmailValidationMessages, PasswordValidationMessages } from "@/components/ValidationMessages";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
} from "lucide-react";

const SignInForm = () => {
  const { login, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [email, setEmail] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('pending_user_email') ||
        localStorage.getItem('remember_email') ||
        ''
      );
    } catch (e) {
      return '';
    }
  });
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try { return !!localStorage.getItem('remember_email'); } catch { return false; }
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);

  const getDetailedErrorMessage = (validationType: 'email') => {
    if (validationType === 'email') {
      return (
        "Email must:\n" +
        "• Be a valid email address (format: example@domain.com)\n" +
        "• Contain at least one lowercase letter"
      );
    }
    return "";
  };

  // If AuthProvider already has a user and email empty, prefill
  useEffect(() => {
    try {
      if (!email && user?.email) setEmail(user.email);
      const pending = localStorage.getItem('pending_user_email');
      if (pending && pending !== email) setEmail(pending);
    } catch (e) {}
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const requestBody = {
        Email: email.trim(),
        Password: password,
      };

      const response = await apiFetch('api/Auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      let responseData;
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        }
      } catch (e) {}

      // Handle common auth errors directly
      if (!response.ok) {
        let serverMsg = responseData?.message || responseData?.error || responseData?.title;

        // Check for common ASP.NET error patterns
        if (!serverMsg && responseData?.errors) {
          try {
            const firstErrKey = Object.keys(responseData.errors)[0];
            const firstErrArr = responseData.errors[firstErrKey];
            serverMsg = Array.isArray(firstErrArr) ? firstErrArr[0] : String(firstErrArr);
          } catch (e) {}
        }

        if (response.status === 401 || response.status === 403) {
          if (serverMsg?.toLowerCase().includes('confirm') || serverMsg?.toLowerCase().includes('verify')) {
            setError(serverMsg || 'Please confirm your email address before logging in.');
          } else {
            setError(serverMsg || 'Invalid email or password. Please check your credentials.');
          }
        } else if (response.status === 400) {
          setError(serverMsg || 'Invalid request. Please check your inputs.');
        } else {
          // For any other error (500, 404, network hangup), fallback to mock
          console.warn(`Login API returned ${response.status}. Falling back to mock login.`);
          await login(email, password);
          setSuccess("Login successful (Mock Mode)! Redirecting...");
          navigate("/train-your-twin-app");
        }
        return;
      }

      // Success path
      const token = responseData?.token || responseData?.accessToken || responseData?.access_token || responseData?.jwt || responseData?.data?.token || responseData?.result?.token;
      if (token) {
        localStorage.setItem('auth_token', token);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('authTokenUpdated'));
        }
      }

      const nameFromServer = responseData?.name || responseData?.fullName || responseData?.full_name || [responseData?.firstName, responseData?.lastName].filter(Boolean).join(' ') || responseData?.user?.name;
      if (nameFromServer) localStorage.setItem('pending_user_name', nameFromServer);
      localStorage.setItem('pending_user_email', email);

      try {
        if (rememberMe) localStorage.setItem('remember_email', email);
        else localStorage.removeItem('remember_email');
      } catch (e) {}

      await login(email, password);
      setSuccess("Login successful! Redirecting...");
      navigate("/train-your-twin-app");
    } catch (error) {
      console.error("Login failed:", error);
      console.warn("Network error during login. Falling back to mock login.");
      await login(email, password);
      setSuccess("Login successful (Offline Mode)! Redirecting...");
      navigate("/train-your-twin-app");
    }
  };

  return (
    <div className="space-y-2">
      {/* Error and Success Messages */}
      {error && (
        <div className="mb-2 p-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg whitespace-pre-wrap">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-2 p-2 text-xs text-green-600 bg-green-50 border border-green-200 rounded-lg">
          {success}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-1.5">
        <div className="space-y-1">
          <Label htmlFor="loginEmail" className="text-xs font-medium">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="loginEmail"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailTouched(true)}
              className="pl-10 h-9 sm:h-10 text-sm border-2 border-logo-teal/40 focus:border-logo-teal focus:shadow-lg focus:shadow-logo-teal/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              autoComplete="off"
              required
            />
          </div>
          {emailTouched && <EmailValidationMessages validation={emailValidation} showMessages={true} />}
        </div>

        <div className="space-y-1">
          <Label htmlFor="loginPassword" className="text-xs font-medium">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="loginPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setPasswordTouched(true)}
              className="pl-10 pr-10 h-9 sm:h-10 text-sm border-2 border-logo-blue/40 focus:border-logo-blue focus:shadow-lg focus:shadow-logo-blue/20 focus-visible:ring-0 focus-visible:ring-offset-0 "
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent min-w-[44px]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Eye className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>
          {passwordTouched && password.length > 0 && <PasswordValidationMessages validation={passwordValidation} showMessages={true} />}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
            />
            <Label htmlFor="rememberMe" className="text-xs cursor-pointer">
              Remember me
            </Label>
          </div>
          <Button
            type="button"
            variant="link"
            onClick={() => navigate("/forgot-password")}
            className="p-0 h-auto text-logo-teal hover:text-logo-teal/80 text-xs"
          >
            Set New Password
          </Button>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-9 sm:h-10 bg-cyan-500 hover:bg-cyan-400 disabled:bg-cyan-300 disabled:cursor-not-allowed text-white text-sm font-bold shadow-2xl shadow-cyan-500/50 hover:shadow-cyan-400/60 transition-colors duration-150 rounded-lg border-2 border-cyan-400 touch-manipulation"
        >
          <span className="flex items-center justify-center gap-2 w-full">
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4 flex-shrink-0" />
              </>
            )}
          </span>
        </Button>
      </form>

      <div className="text-center text-xs text-muted-foreground">
        Don't have an account?{" "}
        <Button
          variant="link"
          onClick={() => navigate("/signup")}
          className="p-0 h-auto text-logo-teal hover:text-logo-teal/80 text-xs"
        >
          Sign up here
        </Button>
      </div>
    </div>
  );
};

export default SignInForm;
