import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const loginSchema = z.object({
  username: z.string().min(1, "Username or Email is required"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type LoginModalProps = {
  isVisible: boolean;
  onClose: () => void;
  onSwitchToRegister: () => void;
};

export function LoginModal({ isVisible, onClose, onSwitchToRegister }: LoginModalProps) {
  const { loginMutation } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    loginMutation.mutate({
      username: values.username,
      password: values.password,
    });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="cyberpunk-border rounded-lg bg-dark-surface p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-heading font-bold text-white">Login</h2>
          <button className="text-gray-400 hover:text-white" onClick={onClose}>
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-300 mb-1 font-mono">EMAIL</FormLabel>
                  <FormControl>
                    <Input 
                      type="text"
                      placeholder="you@example.com" 
                      className="block w-full px-4 py-3 border border-gray-700 bg-dark-lighter rounded-md focus:ring-primary focus:border-primary text-white"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-300 mb-1 font-mono">PASSWORD</FormLabel>
                  <FormControl>
                    <Input 
                      type="password"
                      placeholder="••••••••" 
                      className="block w-full px-4 py-3 border border-gray-700 bg-dark-lighter rounded-md focus:ring-primary focus:border-primary text-white"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex items-center justify-between">
              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox 
                        id="remember-me"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-700 rounded bg-dark-lighter"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel htmlFor="remember-me" className="text-sm text-gray-300">
                        Remember me
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
              
              <a href="#" className="text-sm font-medium text-primary hover:text-primary-dark">
                Forgot password?
              </a>
            </div>
            
            <Button 
              type="submit" 
              className="w-full flex justify-center py-3 border border-transparent rounded-md shadow-sm text-black bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-dark font-heading animate-pulse-glow transition-all duration-300"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Signing in..." : "Sign in"}
            </Button>
            
            <div className="text-center text-sm text-gray-400">
              Don't have an account?
              <button 
                type="button"
                onClick={onSwitchToRegister}
                className="font-medium text-primary hover:text-primary-dark ml-1"
              >
                Sign up
              </button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
