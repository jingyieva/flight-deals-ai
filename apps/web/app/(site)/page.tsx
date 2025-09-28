'use client';

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
    return (
        <div className="p-8 space-y-8">
            <div className="space-y-4">
                <h1 className="text-3xl font-bold">Flight Deals AI</h1>
                <p className="text-lg text-muted-foreground">每日抓取航班 & AI 精選摘要</p>
                <Button asChild>
                    <Link href="/deals">查看近期航班</Link>
                </Button>
            </div>

            <Card className="max-w-xl">
                <CardHeader>
                    <CardTitle>訂閱電子報</CardTitle>
                    <CardDescription>每週寄送精選航班與降價快訊</CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]"
                        onSubmit={(e) => {
                            e.preventDefault();
                            // 之後串接 /api/newsletter
                            alert("DEMO：之後會提交到 /api/newsletter");
                        }}
                    >
                        <div className="space-y-2 sm:pr-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="you@example.com" required />
                        </div>
                        <div className="flex items-end">
                            <Button type="submit" className="w-full sm:w-auto">立即訂閱</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
