function firstReason(business) {
  return business.reasons?.[0] || 'your growing digital presence';
}

export function generateOutreach(business, channel) {
  const name = business.name;
  const ownerOrTeam = business.ownerName || 'there';

  switch (channel) {
    case 'email':
      return {
        subject: `Quick idea for ${name}'s mobile presence`,
        content:
          `Hi ${ownerOrTeam},\n\n` +
          `I came across ${name} and noticed ${business.hasWebsite ? "your website doesn't have a companion mobile app yet" : 'you don\'t have a website or app yet'}. ` +
          `Businesses like yours often see real gains from a simple, well-built app — think easier bookings, repeat customers, and push notifications for offers.\n\n` +
          `I'm a mobile app developer and would love to put together a quick, no-obligation concept for what this could look like for ${name}. ` +
          `Would you be open to a 15-minute call this week?\n\n` +
          `Best,\n[Your Name]`,
      };

    case 'follow_up_email':
      return {
        subject: `Following up — ${name} app concept`,
        content:
          `Hi ${ownerOrTeam},\n\n` +
          `Just following up on my note about building a mobile app for ${name}. ` +
          `I know things get busy — happy to send over a quick mockup first if that's easier than a call. ` +
          `Let me know what works.\n\nBest,\n[Your Name]`,
      };

    case 'linkedin':
      return {
        subject: null,
        content:
          `Hi ${ownerOrTeam} — I help local businesses like ${name} launch simple, effective mobile apps. ` +
          `Noticed ${firstReason(business).toLowerCase()} Would you be open to a quick chat about what a custom app could do for you?`,
      };

    case 'whatsapp':
      return {
        subject: null,
        content:
          `Hi! I'm a mobile app developer and came across ${name}. ` +
          `I think a simple app could really help with bookings/orders and repeat customers. ` +
          `Mind if I send over a quick concept, free to look at?`,
      };

    case 'call_script':
      return {
        subject: null,
        content:
          `Opening: "Hi, is this ${ownerOrTeam}? I'm a local mobile app developer — I help businesses like ${name} ` +
          `get set up with simple apps for bookings, ordering, or loyalty."\n\n` +
          `Hook: "${firstReason(business)} That's usually a quick win with the right app."\n\n` +
          `Ask: "Do you have 10-15 minutes this week for me to walk you through a couple of ideas specific to ${name}? No obligation."\n\n` +
          `If hesitant: "Totally understand — I can just send over a short concept by email/WhatsApp instead, no pressure."`,
      };

    default:
      throw new Error(`Unknown outreach channel: ${channel}`);
  }
}
