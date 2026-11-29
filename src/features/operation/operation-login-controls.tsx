"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { setOperationDemoAccess } from "./demo-access";

export function OperationLoginFields() {
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <fieldset className="min-w-0 space-y-4" aria-describedby="operation-login-availability">
      <legend className="sr-only">Kredensial Operation</legend>
      <p id="operation-login-availability" className="py-1 text-sm leading-relaxed text-muted-foreground">
        Masuk dengan akun Operation belum tersedia. Kedua kolom wajib diisi saat layanan masuk tersedia.
      </p>
      <Input
        label="Username atau email"
        placeholder="nama@nextleap.com"
        aria-required="true"
        aria-describedby="operation-login-availability"
        readOnly
        autoComplete="off"
      />
      <div className="relative">
        <Input
          id="operation-password"
          label="Kata sandi"
          type={passwordVisible ? "text" : "password"}
          placeholder="Kata sandi"
          aria-required="true"
          aria-describedby="operation-login-availability"
          readOnly
          autoComplete="off"
          className="pe-28"
        />
        <button
          type="button"
          aria-controls="operation-password"
          aria-label={passwordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onClick={() => setPasswordVisible((visible) => !visible)}
          className="absolute end-1 bottom-0.5 inline-flex min-h-11 items-center rounded-control px-2 text-xs font-bold text-secondary hover:underline"
        >
          {passwordVisible ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
      <Checkbox label="Ingat saya" disabled />
      <Button disabled className="w-full" aria-describedby="operation-login-availability">Masuk</Button>
    </fieldset>
  );
}

export function OperationDemoEntry() {
  const router = useRouter();

  return (
    <Button
      className="w-full sm:w-auto"
      onClick={() => {
        setOperationDemoAccess(true);
        router.push("/operation/demo");
      }}
    >
      Coba demo Operation
    </Button>
  );
}
