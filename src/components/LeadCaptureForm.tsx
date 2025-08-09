import { useState } from "react";
import { Mail, User, CheckCircle, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateLeadForm, ValidationError } from "@/lib/validation";
import { useLeadStore } from "@/lib/lead-store";

type LeadForm = {
  name: string;
  email: string;
  industry: string;
};

const useLeadForm = () => {
  const [form, setForm] = useState<LeadForm>({
    name: "",
    email: "",
    industry: "",
  });
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const { addLead } = useLeadStore();

  const updateField = (field: keyof LeadForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const clearError = (field: string) => {
    setErrors((prev) => prev.filter((e) => e.field !== field));
  };

  const submitForm = async () => {
    const validationErrors = validateLeadForm(form);
    setErrors(validationErrors);
    if (validationErrors.length > 0) return false;

    try {
      const response = await fetch(
        "https://ytyopyznqpnylebzibby.supabase.co/functions/v1/clever-task",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0eW9weXpucXBueWxlYnppYmJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1NTI3NTUsImV4cCI6MjA3MDEyODc1NX0.nr9WV_ybqZ6PpWT6GjAQm0Bsdr-Q5IejEhToV34VY4E`,
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) throw new Error("Submission failed");

      await addLead({
        ...form,
        submitted_at: new Date().toISOString(),
      });

      return true;
    } catch (error) {
      console.error("Submission error:", error);
      return false;
    }
  };

  return {
    form,
    errors,
    updateField,
    submitForm,
    resetForm: () => setForm({ name: "", email: "", industry: "" }),
  };
};

const SuccessCard = ({
  leadCount,
  onReset,
}: {
  leadCount: number;
  onReset: () => void;
}) => (
  <div className="w-full max-w-md mx-auto">
    <div className="bg-gradient-card p-8 rounded-2xl shadow-card border border-border backdrop-blur-sm animate-slide-up text-center">
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mx-auto shadow-glow animate-glow">
          <CheckCircle className="w-10 h-10 text-primary-foreground" />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-foreground mb-3">
        Welcome aboard! 🎉
      </h2>
      <p className="text-muted-foreground mb-2">
        Thanks for joining! We'll be in touch soon.
      </p>
      <p className="text-sm text-accent mb-8">
        You're #{leadCount} in this session
      </p>

      <div className="space-y-4">
        <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
          <p className="text-sm text-foreground">
            💡 <strong>What's next?</strong>
            <br />
            We'll send you exclusive updates and behind-the-scenes content.
          </p>
        </div>

        <Button
          onClick={onReset}
          variant="outline"
          className="w-full border-border hover:bg-accent/10 transition-smooth group"
        >
          Submit Another Lead
          <User className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Follow our journey on social media
        </p>
      </div>
    </div>
  </div>
);

const FormField = ({
  icon: Icon,
  field,
  value,
  placeholder,
  error,
  onChange,
  type = "text",
  asSelect = false,
  selectOptions = [],
}: {
  icon: React.ComponentType<{ className?: string }>;
  field: keyof LeadForm;
  value: string;
  placeholder: string;
  error?: string;
  onChange: (field: keyof LeadForm, value: string) => void;
  type?: string;
  asSelect?: boolean;
  selectOptions?: { value: string; label: string }[];
}) => (
  <div className="space-y-2">
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
      {asSelect ? (
        <Select value={value} onValueChange={(val) => onChange(field, val)}>
          <SelectTrigger
            className={`pl-10 h-12 ${
              error
                ? "border-destructive"
                : "focus:border-accent focus:shadow-glow"
            }`}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {selectOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(field, e.target.value)}
          className={`pl-10 h-12 ${
            error
              ? "border-destructive"
              : "focus:border-accent focus:shadow-glow"
          }`}
        />
      )}
    </div>
    {error && (
      <p className="text-destructive text-sm animate-fade-in">{error}</p>
    )}
  </div>
);

const FormCard = ({
  form,
  errors,
  onSubmit,
  onFieldChange,
}: {
  form: LeadForm;
  errors: ValidationError[];
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onFieldChange: (field: keyof LeadForm, value: string) => void;
}) => {
  const industryOptions = [
    { value: "technology", label: "Technology" },
    { value: "healthcare", label: "Healthcare" },
    { value: "finance", label: "Finance" },
    { value: "education", label: "Education" },
    { value: "retail", label: "Retail & E-commerce" },
    { value: "manufacturing", label: "Manufacturing" },
    { value: "consulting", label: "Consulting" },
    { value: "other", label: "Other" },
  ];

  const getError = (field: keyof LeadForm) =>
    errors.find((e) => e.field === field)?.message;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-gradient-card p-8 rounded-2xl shadow-card border border-border backdrop-blur-sm animate-slide-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4 shadow-glow">
            <Mail className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Join Our Community
          </h2>
          <p className="text-muted-foreground">
            Be the first to know when we launch
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <FormField
            icon={User}
            field="name"
            value={form.name}
            placeholder="Your name"
            error={getError("name")}
            onChange={onFieldChange}
          />

          <FormField
            icon={Mail}
            field="email"
            value={form.email}
            placeholder="your@email.com"
            error={getError("email")}
            onChange={onFieldChange}
            type="email"
          />

          <FormField
            icon={Building2}
            field="industry"
            value={form.industry}
            placeholder="Select your industry"
            error={getError("industry")}
            onChange={onFieldChange}
            asSelect
            selectOptions={industryOptions}
          />

          <Button
            type="submit"
            className="w-full h-12 bg-gradient-primary text-primary-foreground font-semibold rounded-lg shadow-glow hover:shadow-[0_0_60px_hsl(210_100%_60%/0.3)] transition-smooth transform hover:scale-[1.02]"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Get Early Access
          </Button>

          <p className="text-xs text-muted-foreground text-center mt-6">
            By submitting, you agree to receive updates
          </p>
        </form>
      </div>
    </div>
  );
};

export const LeadCaptureForm = () => {
  const [submitted, setSubmitted] = useState(false);
  const { leads } = useLeadStore();
  const { form, errors, updateField, submitForm, resetForm } = useLeadForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await submitForm();
    if (success) {
      setSubmitted(true);
      resetForm();
    }
  };

  if (submitted) {
    return (
      <SuccessCard
        leadCount={leads.length}
        onReset={() => setSubmitted(false)}
      />
    );
  }

  return (
    <FormCard
      form={form}
      errors={errors}
      onSubmit={handleSubmit}
      onFieldChange={updateField}
    />
  );
};
