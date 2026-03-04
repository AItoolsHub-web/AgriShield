declare module "bcryptjs" {
  export function hashSync(password: string, saltOrRounds?: number): string;
  export function compareSync(password: string, hash: string): boolean;

  const bcrypt: {
    hashSync: typeof hashSync;
    compareSync: typeof compareSync;
  };

  export default bcrypt;
}
