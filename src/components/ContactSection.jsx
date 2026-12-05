import {
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Github,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast, ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import emailjs from "@emailjs/browser";
import { format } from "date-fns";
import { instagramProfile } from "../data/instagram.mjs";
import { useLocale } from "../lib/locale";

export const ContactSection = () => {
  const { copy: { contact: copy, social, name } } = useLocale();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const theme = localStorage.getItem("theme");
    setIsDarkMode(theme === "dark");
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const timestamp = format(new Date(), "yyyy-MM-dd HH:mm:ss");

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: formData.name,
          email: formData.email,
          message: formData.message,
          time: timestamp,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setIsSent(true);
      setFormData({ name: "", email: "", message: "" });

      toast.success(copy.success, {
        toastId: "contact-success",
        position: "bottom-right",
        autoClose: 3500,
        theme: isDarkMode ? "dark" : "light",
        transition: Slide,
      });
    } catch (error) {
      console.error("EmailJS Error:", error);
      toast.error(copy.error, {
        toastId: "contact-error",
        position: "bottom-right",
        autoClose: 3500,
        theme: isDarkMode ? "dark" : "light",
        transition: Slide,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toastClassName = "relative flex items-center p-4 rounded-xl shadow-lg bg-card text-foreground";

  return (
    <section id="contact" className="panel contact-panel">
      <div className="contact-inner">
        <div className="panel-heading">
          <h2 className="panel-title">{copy.heading}</h2>
          <MessageSquare className="widget-icon" aria-hidden="true" />
        </div>
        <p className="quiet">{copy.intro}</p>
        <div className="contact-links">
          <a href="mailto:ku.minsoo0314@gmail.com">
            <Mail size={16} aria-hidden="true" /> ku.minsoo0314@gmail.com
          </a>
          <p><MapPin size={16} aria-hidden="true" /> {copy.address}</p>
          <div className="contact-socials">
            <a href="https://linkedin.com/in/minsooku" aria-label={social.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /></a>
            <a href="https://github.com/minsoo-creates" aria-label={social.github} target="_blank" rel="noreferrer"><Github size={17} /></a>
            <a href={instagramProfile} aria-label={social.instagram} target="_blank" rel="noreferrer"><Instagram size={17} /></a>
          </div>
        </div>
        <details className="contact-form-details">
          <summary className="widget-summary">{copy.form}</summary>
          <div className="contact-form-body">
            {!isSent ? (
              <form className="space-y-4 w-full" onSubmit={handleSubmit}>

                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium mb-2"
                  >
                    {copy.name}
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-hidden focus:ring-2 focus:ring-primary placeholder:text-muted-foreground"
                    placeholder={name}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium mb-2"
                  >
                    {copy.emailField}
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-hidden focus:ring-2 focus:ring-primary placeholder:text-muted-foreground"
                    placeholder="your@email.com"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium mb-2"
                  >
                    {copy.message}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-md border border-border bg-background focus:outline-hidden focus:ring-2 focus:ring-primary resize-none placeholder:text-muted-foreground"
                    placeholder={copy.messageExample}
                    disabled={isSubmitting}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="site-button site-button-primary w-full disabled:opacity-60"
                >
                  {isSubmitting ? copy.sending : copy.form}
                  <Send size={16} />
                </button>
              </form>
            ) : (
              <div className="text-center">
                <h3 className="text-xl font-medium mb-4 text-primary">
                  {copy.sent}
                </h3>
              </div>
            )}
          </div>
        </details>
      </div>

      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick={false}
        closeButton={false}
        pauseOnFocusLoss
        draggable={false}
        pauseOnHover
        transition={Slide}
        toastClassName={toastClassName}
        bodyClassName="text-sm font-medium"
      />
    </section>
  );
};
