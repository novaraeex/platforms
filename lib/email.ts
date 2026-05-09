import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendEditToken(email: string, slug: string, editToken: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: [email],
      subject: `Edit token for your portfolio: ${slug}.portfolios.dev`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #333;">Your Portfolio Edit Token</h2>
          <p>Hi there,</p>
          <p>You can use the token below to update your portfolio at <strong>${slug}.portfolios.dev</strong>:</p>
          <div style="background: #f4f4f4; padding: 15px; border-radius: 5px; font-family: monospace; font-size: 16px; margin: 20px 0;">
            ${editToken}
          </div>
          <div style="margin: 20px 0;">
            <h3>What you can do with this token:</h3>
            <ul>
              <li>Update your portfolio information</li>
              <li>Change your theme</li>
              <li>Upload a new resume</li>
              <li>Store it in a password manager for future updates</li>
            </ul>
          </div>
          <p>To update your portfolio, visit the settings page and use this token when prompted.</p>
          <p>Best,<br/>The Portfolios.dev Team</p>
        </div>
      `,
    })

    if (error) {
      console.error("Failed to send edit token email:", error)
      throw error
    }

    return data
  } catch (error) {
    console.error("Failed to send edit token email:", error)
    throw error
  }
}
