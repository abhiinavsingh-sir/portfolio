import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const registerSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the terms and conditions" }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

type RegisterModalProps = {
  isVisible: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
};

export function RegisterModal({ isVisible, onClose, onSwitchToLogin }: RegisterModalProps) {
  const { registerMutation } = useAuth();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    const username = values.email.split('@')[0]; // Generate username from email
    
    registerMutation.mutate({
      username,
      email: values.email,
      password: values.password,
    });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="cyberpunk-border rounded-lg bg-dark-surface p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-heading font-bold text-white">Create Account</h2>
          <button className="text-gray-400 hover:text-white" onClick={onClose}>
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-300 mb-1 font-mono">EMAIL</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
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
                  <p className="mt-1 text-xs text-gray-400">Must be at least 8 characters with numbers and symbols</p>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-300 mb-1 font-mono">CONFIRM PASSWORD</FormLabel>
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
            
            <FormField
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox 
                      id="terms"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="h-4 w-4 text-primary focus:ring-primary border-gray-700 rounded bg-dark-lighter"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel htmlFor="terms" className="text-sm text-gray-300">
                      I agree to the <a href="#" className="text-primary">Terms</a> and <a href="#" className="text-primary">Privacy Policy</a>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              className="w-full flex justify-center py-3 border border-transparent rounded-md shadow-sm text-black bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary focus:ring-offset-dark font-heading animate-pulse-glow transition-all duration-300"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Creating Account..." : "Create Account"}
            </Button>
            
            <div className="text-center text-sm text-gray-400">
              Already have an account?
              <button 
                type="button"
                onClick={onSwitchToLogin}
                className="font-medium text-primary hover:text-primary-dark ml-1"
              >
                Sign in
              </button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
