"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getNewsArticles, getCategories, getTags } from "@/lib/api";

export default function DebugPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testAPI = async (url: string, method: string = "GET", body?: any) => {
    setLoading(true);
    setResult({ status: "Testing...", url });

    try {
      const options: RequestInit = {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        ...(body && { body: JSON.stringify(body) }),
      };

      const response = await fetch(url, options);
      const data = await response.json().catch(() => null);

      setResult({
        status: response.ok ? "✅ SUCCESS" : "❌ FAILED",
        statusCode: response.status,
        statusText: response.statusText,
        url,
        headers: Object.fromEntries(response.headers.entries()),
        data,
      });
    } catch (error: any) {
      setResult({
        status: "❌ ERROR",
        url,
        error: error.message,
        type: error.name,
        hint: "Possible causes:\n- CORS not configured\n- Backend not running\n- SSL certificate issue\n- Wrong URL/Port",
      });
    } finally {
      setLoading(false);
    }
  };

  const testTransformedAPI = async (name: string, apiFn: Function) => {
    setLoading(true);
    setResult({ status: "Testing with transform...", name });

    try {
      const data = await apiFn();
      setResult({
        status: "✅ SUCCESS (Transformed)",
        name,
        dataCount: Array.isArray(data) ? data.length : 1,
        sample: Array.isArray(data) ? data[0] : data,
        fullData: data,
      });
    } catch (error: any) {
      setResult({
        status: "❌ ERROR",
        name,
        error: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const testEndpoints = [
    {
      name: "✅ Categories OData (No Auth)",
      url: "https://localhost:7017/api/categories/odata",
    },
    {
      name: "✅ News Articles OData (No Auth)",
      url: "https://localhost:7017/api/newsarticles/odata",
    },
    {
      name: "✅ Tags OData (No Auth)",
      url: "https://localhost:7017/api/tags/odata",
    },
    {
      name: "🔒 Categories (Requires Auth)",
      url: "https://localhost:7017/api/categories",
    },
    {
      name: "🔐 Auth Login Test",
      url: "https://localhost:7017/api/auth/login",
      method: "POST",
      body: { email: "admin@example.com", password: "admin123" },
    },
  ];

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">🔧 API Debug Tool</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Environment Variables</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 font-mono text-sm">
            <div>
              <strong>NEXT_PUBLIC_API_BASE_URL:</strong>{" "}
              {process.env.NEXT_PUBLIC_API_BASE_URL || "NOT SET ❌"}
            </div>
            <div>
              <strong>NODE_ENV:</strong> {process.env.NODE_ENV}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>🎯 Test Transformed API (Recommended)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              onClick={() => testTransformedAPI("getCategories", getCategories)}
              disabled={loading}
              variant="default"
            >
              Test Categories (Transformed)
            </Button>
            <Button
              onClick={() =>
                testTransformedAPI("getNewsArticles", getNewsArticles)
              }
              disabled={loading}
              variant="default"
            >
              Test Articles (Transformed)
            </Button>
            <Button
              onClick={() => testTransformedAPI("getTags", getTags)}
              disabled={loading}
              variant="default"
            >
              Test Tags (Transformed)
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Test Raw Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {testEndpoints.map((endpoint, index) => (
              <Button
                key={index}
                onClick={() =>
                  testAPI(endpoint.url, endpoint.method, endpoint.body)
                }
                disabled={loading}
                variant="outline"
                className="justify-start h-auto py-3"
              >
                <div className="text-left">
                  <div className="font-semibold">{endpoint.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {endpoint.method || "GET"} {endpoint.url}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded overflow-auto text-sm max-h-[500px]">
              {JSON.stringify(result, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>💡 Backend vs Frontend Mapping</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div>
              <strong>NewsArticle:</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>✅ newsArticleId → id</li>
                <li>✅ newsTitle → title</li>
                <li>✅ newsContent → content</li>
                <li>✅ createdDate → createdAt</li>
                <li>✅ createdBy → author</li>
              </ul>
            </div>
            <div>
              <strong>Category:</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>✅ categoryId → id</li>
                <li>✅ categoryName → name</li>
              </ul>
            </div>
            <div>
              <strong>SystemAccount:</strong>
              <ul className="ml-4 mt-1 space-y-1">
                <li>✅ accountId → id</li>
                <li>✅ accountName → name</li>
                <li>✅ accountEmail → email</li>
                <li>✅ accountRole (0/1/2) → role (Admin/Staff/Lecturer)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
