"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Portfolio {
  id: string
  slug: string
  vanityDomain: string | null
  data: any
}

interface VanityDomainSettingsProps {
  portfolio: Portfolio
}

export function VanityDomainSettings({ portfolio }: VanityDomainSettingsProps) {
  const [vanityDomain, setVanityDomain] = useState(portfolio.vanityDomain || "")
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")

  const saveVanityDomain = async () => {
    setIsSaving(true)
    setMessage("")
    setMessageType("")

    try {
      const response = await fetch(`/api/portfolio/${portfolio.slug}/vanity-domain`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ vanityDomain: vanityDomain.trim() || null }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage("Vanity domain saved successfully!")
        setMessageType("success")
        
        // Revalidate the portfolio page
        await fetch(`/api/revalidate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slug: portfolio.slug }),
        })
      } else {
        setMessage(data.error || "Failed to save vanity domain")
        setMessageType("error")
      }
    } catch (error) {
      setMessage("Network error. Please try again.")
      setMessageType("error")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Custom Domain</CardTitle>
        <CardDescription>
          Map your own domain to this portfolio (e.g., yourname.dev)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="vanity-domain">Domain Name</Label>
            <Input
              id="vanity-domain"
              placeholder="yourname.dev"
              value={vanityDomain}
              onChange={(e) => setVanityDomain(e.target.value)}
              className="mt-1"
            />
          </div>
          
          {vanityDomain && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">DNS Setup Instructions</h4>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Go to your domain registrar's DNS settings</li>
                <li>Create a CNAME record pointing to: <code className="bg-blue-100 px-2 py-1 rounded">cname.portfolios.dev</code></li>
                <li>Wait for DNS propagation (can take up to 24 hours)</li>
                <li>Your portfolio will be available at: <code className="bg-blue-100 px-2 py-1 rounded">{vanityDomain}</code></li>
              </ol>
            </div>
          )}
        </div>

        {message && (
          <div className={`p-3 rounded-lg text-sm ${
            messageType === "success" 
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}>
            {message}
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={saveVanityDomain}
            disabled={isSaving}
            className="flex-1"
          >
            {isSaving ? "Saving..." : "Save Domain"}
          </Button>
          
          {portfolio.vanityDomain && (
            <Button
              variant="outline"
              onClick={() => setVanityDomain("")}
              disabled={isSaving}
            >
              Remove
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
