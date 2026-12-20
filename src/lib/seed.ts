import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NovaSocial database...");

  // Clean existing records
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationMember.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.storyView.deleteMany();
  await prisma.storyMedia.deleteMany();
  await prisma.story.deleteMany();
  await prisma.reel.deleteMany();
  await prisma.savedPost.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.like.deleteMany();
  await prisma.postHashtag.deleteMany();
  await prisma.postMedia.deleteMany();
  await prisma.post.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.followRequest.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.hashtag.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // 1. Create Admin & Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@novasocial.com",
      username: "admin",
      passwordHash,
      role: "ADMIN",
      profile: {
        create: {
          displayName: "NovaSocial Admin",
          bio: "Official System Administrator for NovaSocial 🚀",
          website: "https://novasocial.com",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
        },
      },
    },
  });

  const alice = await prisma.user.create({
    data: {
      email: "alice@example.com",
      username: "alice_vibe",
      passwordHash,
      profile: {
        create: {
          displayName: "Alice Chen",
          bio: "Digital creator & travel enthusiast 📸✨ SF / NYC",
          website: "https://alicechen.design",
          avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
        },
      },
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: "bob@example.com",
      username: "bob_developer",
      passwordHash,
      profile: {
        create: {
          displayName: "Bob Smith",
          bio: "Full-stack engineer building cool apps with React & Next.js 💻",
          website: "https://github.com/bob",
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
        },
      },
    },
  });

  const charlie = await prisma.user.create({
    data: {
      email: "charlie@example.com",
      username: "charlie_foodie",
      passwordHash,
      profile: {
        create: {
          displayName: "Charlie Food & Travel",
          bio: "Exploring culinary spots around the globe 🍜☕️",
          avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
          isPrivate: true,
        },
      },
    },
  });

  // 2. Follow Relationships
  await prisma.follow.create({ data: { followerId: alice.id, followingId: bob.id } });
  await prisma.follow.create({ data: { followerId: bob.id, followingId: alice.id } });
  await prisma.follow.create({ data: { followerId: admin.id, followingId: alice.id } });

  // 3. Hashtags
  const tagTravel = await prisma.hashtag.create({ data: { name: "travel" } });
  const tagCoding = await prisma.hashtag.create({ data: { name: "coding" } });
  const tagVibes = await prisma.hashtag.create({ data: { name: "vibes" } });

  // 4. Posts
  const post1 = await prisma.post.create({
    data: {
      userId: alice.id,
      caption: "Golden hour sunset views over the coastal cliffs. Unbelievable vibes today! 🌅 #travel #vibes",
      location: "Big Sur, California",
      media: {
        create: [
          {
            fileUrl: "https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1080&q=80",
            mediaType: "IMAGE",
          },
        ],
      },
      hashtags: {
        create: [{ hashtagId: tagTravel.id }, { hashtagId: tagVibes.id }],
      },
    },
  });

  const post2 = await prisma.post.create({
    data: {
      userId: bob.id,
      caption: "Late night coding session setup. Next.js 14 + Tailwind CSS is pure magic! ⚡️ #coding",
      location: "San Francisco, CA",
      media: {
        create: [
          {
            fileUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1080&q=80",
            mediaType: "IMAGE",
          },
        ],
      },
      hashtags: {
        create: [{ hashtagId: tagCoding.id }],
      },
    },
  });

  // 5. Likes & Comments
  await prisma.like.create({ data: { userId: bob.id, postId: post1.id } });
  await prisma.like.create({ data: { userId: admin.id, postId: post1.id } });
  await prisma.like.create({ data: { userId: alice.id, postId: post2.id } });

  await prisma.comment.create({
    data: { userId: bob.id, postId: post1.id, text: "Stunning shot Alice! Amazing lighting." },
  });
  await prisma.comment.create({
    data: { userId: alice.id, postId: post2.id, text: "That setup looks clean Bob! 🚀" },
  });

  // 6. Stories
  await prisma.story.create({
    data: {
      userId: alice.id,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      media: {
        create: [
          {
            fileUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1080&q=80",
            mediaType: "IMAGE",
            caption: "Morning walk by the beach 🌊",
          },
        ],
      },
    },
  });

  await prisma.story.create({
    data: {
      userId: bob.id,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      media: {
        create: [
          {
            fileUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1080&q=80",
            mediaType: "IMAGE",
            caption: "Healthy bowl for lunch 🥗",
          },
        ],
      },
    },
  });

  // 7. Reels
  await prisma.reel.create({
    data: {
      userId: alice.id,
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-tree-branches-in-the-breeze-1187-large.mp4",
      caption: "Serene nature moments 🌱✨ #reels #nature",
      audioTitle: "Nature Soundscapes - Original",
    },
  });

  // 8. Conversation & Messages between Alice and Bob
  const conv = await prisma.conversation.create({
    data: {
      members: {
        create: [{ userId: alice.id }, { userId: bob.id }],
      },
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: alice.id,
      content: "Hey Bob! How is the new NovaSocial project coming along?",
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: bob.id,
      content: "Hey Alice! It's looking incredible, super fast and responsive!",
    },
  });

  // 9. Notifications
  await prisma.notification.create({
    data: {
      recipientId: alice.id,
      actorId: bob.id,
      type: "LIKE",
      entityId: post1.id,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
