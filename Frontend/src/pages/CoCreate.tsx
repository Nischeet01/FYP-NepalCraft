import { useState, useEffect } from "react";
import { postJSON, getJSON } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface CoCreateRequest {
  id: number;
  name: string;
  email: string;
  message: string;
}

export default function CoCreate() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [requests, setRequests] = useState<CoCreateRequest[]>([]);
  const { toast } = useToast();

  async function loadRequests() {
    try {
      const data = await getJSON("/api/co-create/");
      setRequests(data);
    } catch (err) {
      console.error("Failed to load requests", err);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setStatus("loading");
  setErrorMsg("");

  const form = e.currentTarget as HTMLFormElement | null;
  if (!form) return;

  const fd = new FormData(form);
  const payload = {
    name: fd.get("name"),
    email: fd.get("email"),
    message: fd.get("message"),
  };

  try {
    await postJSON("/api/co-create/", payload);
    setStatus("success");
    form.reset();   // ✅ safe now
    loadRequests();
    toast({
      title: "Request Submitted!",
      description: "Your co-creation request has been sent successfully.",
    });
  } catch (err: any) {
    console.error(err);
    setErrorMsg(err.message);
    setStatus("error");
    toast({
      title: "Submission Failed",
      description: "There was an error submitting your request. Please try again.",
      variant: "destructive",
    });
  }
}


  return (
    <div className="container py-10">
      <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Co-Create with Us</h1>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <Input name="name" placeholder="Your Name" required />
        <Input name="email" type="email" placeholder="Your Email" required />
        <Textarea name="message" placeholder="Describe your idea..." required />

        <Button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Sending..." : "Submit Request"}
        </Button>
      </form>

      {status === "success" && (
        <p className="text-green-600 mb-4">✅ Request submitted successfully!</p>
      )}
      {status === "error" && (
        <p className="text-red-600 mb-4">❌ Something went wrong: {errorMsg}</p>
      )}

      {/* List of requests */}
      <h2 className="text-xl font-semibold mb-4">Previous Requests</h2>
      <ul className="space-y-2">
        {requests.map((r) => (
          <li key={r.id} className="border p-3 rounded-lg bg-gray-50">
            <p className="font-bold">{r.name} ({r.email})</p>
            <p className="text-sm text-gray-700">{r.message}</p>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
