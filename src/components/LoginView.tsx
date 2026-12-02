import { useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { Icon } from "./Icons";

interface LoginViewProps {
  onSuccess: (session: Session | null) => void;
}

export function LoginView({ onSuccess }: LoginViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    if (!isSupabaseConfigured) {
      setError("Ứng dụng chưa được cấu hình kết nối Supabase.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (authError) {
        if (
          authError.status === 400 ||
          authError.message.toLowerCase().includes("invalid login credentials") ||
          authError.message.toLowerCase().includes("email not confirmed")
        ) {
          setError("Email hoặc mật khẩu không đúng");
        } else {
          setError(authError.message || "Email hoặc mật khẩu không đúng");
        }
        return;
      }

      onSuccess(data.session ?? null);
    } catch {
      setError("Không thể kết nối tới máy chủ xác thực. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rb-auth-layout" aria-labelledby="login-heading">
      <div className="rb-auth-editorial">
        <div className="rb-eyebrow">
          <span className="rb-eyebrow-line" />
          <span>Xác thực sinh viên</span>
        </div>

        <h1 id="login-heading" className="rb-auth-title">
          Đăng nhập để{" "}
          <span className="rb-inline-thumb">
            <img
              src="/images/room-a.jpg"
              alt="Phòng học nhóm Phòng A"
              width={96}
              height={54}
            />
          </span>{" "}
          đặt đúng phòng, đúng khung giờ.
        </h1>

        <p className="rb-auth-lead">
          Mọi lượt đặt phòng được gắn trực tiếp với danh tính sinh viên qua
          Supabase Auth. Hệ thống chỉ mở bảng lịch và thao tác đặt/hủy sau khi
          phiên đăng nhập được xác minh.
        </p>

        <div className="rb-auth-rules">
          <div className="rb-auth-rule-item">
            <span className="rb-mono-tag">08:00–18:00</span>
            <span>Khung giờ mở cửa theo múi giờ Asia/Ho_Chi_Minh</span>
          </div>
          <div className="rb-auth-rule-item">
            <span className="rb-mono-tag">15 PHÚT</span>
            <span>Bước thời gian chuẩn, tối đa 4 giờ mỗi lượt đặt</span>
          </div>
          <div className="rb-auth-rule-item">
            <span className="rb-mono-tag">RLS + GIST</span>
            <span>Chặn trùng giờ ở tầng database và bảo vệ quyền chủ lịch</span>
          </div>
        </div>
      </div>

      <div className="rb-auth-panel">
        <div className="rb-auth-card">
          <div className="rb-auth-card-head">
            <span className="rb-auth-lock-badge" aria-hidden="true">
              <Icon name="lock" size={18} />
            </span>
            <div>
              <h2>Tài khoản sinh viên</h2>
              <p>Sử dụng email trường và mật khẩu đã được cấp.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="rb-form" noValidate>
            <div className="rb-field">
              <label htmlFor="login-email">Email sinh viên</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="sv1@roombook.edu.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="rb-field">
              <label htmlFor="login-password">Mật khẩu</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            {error && (
              <div className="rb-form-error" role="alert">
                <Icon name="alert" size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="rb-btn rb-btn-navy rb-btn-full"
              disabled={submitting}
            >
              {submitting ? "Đang xác thực…" : "Đăng nhập"}
              {!submitting && <Icon name="arrow" size={16} />}
            </button>
          </form>

          <div className="rb-auth-demo-note">
            <p className="rb-auth-demo-title">Tài khoản thử nghiệm lớp học</p>
            <div className="rb-auth-demo-grid">
              <div>
                <code>sv1@roombook.edu.vn</code>
                <span>Sinh viên 1</span>
              </div>
              <div>
                <code>sv2@roombook.edu.vn</code>
                <span>Sinh viên 2</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
