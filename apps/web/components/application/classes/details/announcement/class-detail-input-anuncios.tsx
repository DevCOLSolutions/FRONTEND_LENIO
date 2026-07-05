"use client"

import { useState } from "react"
import { Image, Paperclip, Link, Send, Smile } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { useAuthStore } from "@/store/auth-store"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import { Clase } from "@/types/classes"
import EmojiPicker, { EmojiClickData } from "emoji-picker-react"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"



export function PublicacionInput({ clase }: { clase: Clase }) {
    const user = useAuthStore((s) => s.user)
    const [content, setContent] = useState("")

    const handlePublish = () => {
        if (!content.trim()) return
        console.log("Publicar:", content)
        setContent("")
    }
    const color = lenioPalette.find(c => c.id === clase.paletteId)

    const [emoji, setEmoji] = useState("🎓")

    function handleEmojiClick(data: EmojiClickData) {
        setContent((prev) => prev + data.emoji)
    }
    return (
        <div className={cn(
            "border rounded-xl p-3 bg-background transition-all duration-200"
        )}>
            <div className="flex gap-3">
                <Avatar className="size-8 shrink-0 mt-0.5">
                    <AvatarFallback className="text-xs">
                        {user?.name?.charAt(0) ?? "A"}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex flex-col gap-2">
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}

                        placeholder="Escribe un anuncio, comparte un material o deja una nota para tus estudiantes..."
                        rows={3}
                        className="w-full resize-none bg-transparent outline-none text-sm placeholder:text-muted-foreground transition-all duration-200"
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handlePublish()
                        }}
                    />


                    <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                                <Image className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                                <Paperclip className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                                <Link className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-foreground">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button variant="ghost" size="icon" >
                                            <Smile />
                                        </Button>
                                    </PopoverTrigger>

                                    <PopoverContent className="w-auto p-0">
                                        <EmojiPicker
                                            onEmojiClick={handleEmojiClick}
                                            lazyLoadEmojis
                                        />
                                    </PopoverContent>
                                </Popover>
                            </Button>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                                Ctrl+Enter para publicar
                            </span>
                            <Button

                                size="sm"
                                onClick={handlePublish}
                                disabled={!content.trim()}
                            >
                                <Send className="size-3.5" />
                                Publicar
                            </Button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}