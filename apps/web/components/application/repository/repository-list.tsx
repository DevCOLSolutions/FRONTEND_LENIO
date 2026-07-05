import React from 'react'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { formatDate } from '@/lib/dateFormat'
import { RepoIcon } from '@/lib/repositorio-icons'
import { formatBytes } from '@/lib/bytesFormat'
import RepositoryOptionsItem from './repository-options-item'
import { RepoNode } from '@/types/RepoNode'

type RepositoryListProps = {
    items: RepoNode[]
    onOpenFolder: (folder: RepoNode) => void
    onSelect: (item: RepoNode | null) => void
    selected: RepoNode | null
    extraActions?: (item: RepoNode) => React.ReactNode
}
export const RepositoryList = ({
    items,
    onOpenFolder,
    onSelect,
    selected,
    extraActions,
}: RepositoryListProps) => {
    return (
        <div>
            <Table>
                <TableCaption></TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className='min-w-md'>Nombre</TableHead>
                        <TableHead className="">Propietario</TableHead>
                        <TableHead className="">Tamaño</TableHead>
                        <TableHead className="">Fecha de modificación</TableHead>
                        <TableHead className="text-right">Opciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {items.map((item) => {
                        return (
                            <TableRow
                                key={item.id}
                                className={item.type === "folder" ? "cursor-pointer" : ""}
                                onDoubleClick={() => {
                                    if (item.type === "folder") {
                                        onOpenFolder(item)
                                    }
                                }}
                            >
                                <TableCell className="font-medium flex items-center gap-3">
                                    <span><RepoIcon type={item.type} paletteId={item.paletteId} /></span>
                                    {item.name}
                                </TableCell>
                                <TableHead className="min-w-xs">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Avatar className='size-6'>
                                            <AvatarFallback>{item.owner.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span>{item.owner.name}</span>
                                    </div>
                                </TableHead>
                                <TableCell className='text-muted-foreground'>{formatBytes(item.size)}</TableCell>
                                <TableCell className='text-muted-foreground'>{formatDate(item.modifiedAt)}</TableCell>
                                <TableCell className="text-right flex justify-end text-muted-foreground">
                                    {extraActions && (
                                        <div>{extraActions(item)}</div>
                                    )}
                                    <RepositoryOptionsItem node={item} onSelect={onSelect} selected={selected} />
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    )
}
