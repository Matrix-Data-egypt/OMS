import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
const db=new PrismaClient();
async function main(){const name=process.env.ADMIN_NAME,email=process.env.ADMIN_EMAIL?.toLowerCase(),password=process.env.ADMIN_PASSWORD;if(!name||!email||!password||password.length<12)throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters');const passwordHash=await bcrypt.hash(password,12);await db.adminUser.upsert({where:{email},create:{name,email,passwordHash},update:{name,passwordHash}});console.log('CMS administrator created or updated.');}
main().finally(()=>db.$disconnect());
