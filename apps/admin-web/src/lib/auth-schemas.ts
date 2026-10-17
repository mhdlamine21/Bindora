import { z } from "zod";

// regles alignees avec la validation backend (form request laravel)
// pour eviter un ecart entre ce que le frontend accepte et ce que
// l api accepte reellement
export const registerSchema = z
  .object({
    name: z.string().min(1, "Merci d indiquer votre nom."),
    email: z.string().email("Cette adresse e-mail ne semble pas valide."),
    password: z
      .string()
      .min(10, "Le mot de passe doit contenir au moins 10 caracteres.")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule.")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),
    password_confirmation: z.string(),
    // honeypot anti-spam, toujours vide pour un humain, jamais affiche
    website: z.string().optional(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Les deux mots de passe ne correspondent pas.",
    path: ["password_confirmation"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Cette adresse e-mail ne semble pas valide."),
  password: z.string().min(1, "Merci d indiquer votre mot de passe."),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
