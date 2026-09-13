'use client';

import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Field, FieldContent } from '../components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '../components/ui/input-group';
import { User, Lock } from 'lucide-react';

export default function Home() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#021421] text-cyan-100 selection:bg-cyan-300/30">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(104,180,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(104,180,255,0.12)_1px,transparent_1px)] bg-[size:32px_32px]" />

      <div className="relative w-full max-w-[420px] rounded-md border border-cyan-200/10 bg-[#0d1d2d]/80 px-6 py-6 shadow-[0_0_26px_rgba(36,182,255,0.15)] backdrop-blur-sm">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="animate-pulse inline-block h-2.5 w-2.5 rounded-full bg-green-300 shadow-[0_0_12px_rgba(48,239,122,0.9)]" />
          <h1 className="text-[1.75rem] font-normal tracking-[0.28rem] text-cyan-100">
            ORBITAL_OS
            <span className="ml-3 text-[0.7rem] tracking-[0.2rem] text-cyan-200/80">
              v2.1
            </span>
          </h1>
        </div>

        <div className="mb-5 flex justify-center gap-8 border-b border-cyan-200/15 pb-3 text-xs tracking-[0.26rem] text-cyan-200/70 uppercase">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={
              mode === 'login'
                ? 'border-b border-cyan-200/80 pb-2 text-cyan-100'
                : 'pb-2 text-cyan-200/60'
            }
          >
            login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={
              mode === 'register'
                ? 'border-b border-cyan-200/80 pb-2 text-cyan-100'
                : 'pb-2 text-cyan-200/60'
            }
          >
            registration
          </button>
        </div>

        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            // TODO: handle form submit (login or registration)
          }}
        >
          <Field className="w-full">
            <FieldContent>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <User className="h-4 w-4 text-cyan-200/80" aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label="Username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username"
                  className="text-cyan-100/90"
                />
              </InputGroup>
            </FieldContent>
          </Field>

          <Field className="w-full">
            <FieldContent>
              <InputGroup>
                <InputGroupAddon align="inline-start">
                  <Lock className="h-3.5 w-3.5 text-cyan-200/80" aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  aria-label="Password"
                  name="password"
                  type="password"
                  autoComplete={
                    mode === 'register' ? 'new-password' : 'current-password'
                  }
                  placeholder="Enter your password"
                  className="text-cyan-100/90"
                />
              </InputGroup>
            </FieldContent>
          </Field>

          {mode === 'register' && (
            <Field className="w-full">
              <FieldContent>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <Lock
                      className="h-3.5 w-3.5 text-cyan-200/80"
                      aria-hidden
                    />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-label="Confirm password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    type="password"
                    autoComplete="new-password"
                    className="text-cyan-100/90"
                  />
                </InputGroup>
              </FieldContent>
            </Field>
          )}

          {/* Remember / forgot only for login */}
          {mode === 'login' && (
            <div className="flex items-center justify-between text-[0.57rem] tracking-[0.18rem] text-cyan-200/70 uppercase">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 rounded border-cyan-200/50 bg-transparent"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className="text-cyan-200/70 hover:text-cyan-100"
              >
                Forgot_credentials
              </button>
            </div>
          )}

          <Button type="submit">
            {mode === 'register' ? 'Initialize account' : 'Authenticate'}
          </Button>
        </form>
      </div>
    </div>
  );
}
