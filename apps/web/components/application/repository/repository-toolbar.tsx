import React, { useState } from 'react'
import { Folder, BookOpen, CheckSquare, StickyNote, FolderOpen, Star, Search, Plus, List, LayoutGrid, Trash2, Users, SearchIcon, Clock, PackageOpen } from "lucide-react"
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import {
    ButtonGroup,
    ButtonGroupSeparator,
    ButtonGroupText,
} from "@workspace/ui/components/button-group"
import RepositoryFilters, { SortBy, TypeFilter } from './repository-filters'
import { Section } from './repository-container'
import RepositoryCreate from './repository-create'

const sections = [
    { id: "mine", label: "Mi unidad", icon: PackageOpen },
    { id: "shared", label: "Compartidos conmigo", icon: Users },
    { id: "trash", label: "Papelera", icon: Trash2 },
    { id: "favorites", label: "Favoritos", icon: Star },
    { id: "recent", label: "Recientes", icon: Clock }
]

interface RepositoryToolbarProps {
    view: "list" | "grid"
    activeSection: Section
    onViewChange: (view: "list" | "grid") => void
    onSectionChange: (section: Section) => void
    sortBy: SortBy
    typeFilter: TypeFilter
    onSortChange: (value: SortBy) => void
    onTypeFilterChange: (value: TypeFilter) => void
}

const RepositoryToolbar = ({ view, activeSection, onViewChange, onSectionChange, sortBy, typeFilter, onSortChange, onTypeFilterChange }: RepositoryToolbarProps) => {

    return (
        <div className='my-4 '>
            <div className="">
                <div className="flex items-center justify-between ">
                    <div className="flex items-center gap-2 ">

                        {sections.map((section) => (
                            <Button
                                key={section.id}
                                onClick={() => onSectionChange(section.id as Section)}
                                variant={activeSection === section.id ? "outline" : "outline"}
                                className={cn(
                                    "flex items-center border gap-2 px-3 py-1.5 rounded-lg  text-sm whitespace-nowrap transition-colors",
                                    activeSection === section.id
                                        ? "bg-accent border text-primary"
                                        : "text-muted-foreground hover:bg-muted"
                                )}
                            >
                                <section.icon className="size-4" />
                                {section.label}
                            </Button>
                        ))}
                    </div>
                    <div className="flex items-center gap-3">
                        <RepositoryCreate trigger={
                            <Button >
                                <Plus className="size-4" />
                                Nuevo
                            </Button>} />
                        <RepositoryFilters
                            sortBy={sortBy}
                            typeFilter={typeFilter}
                            onSortChange={onSortChange}
                            onTypeFilterChange={onTypeFilterChange} />


                        <div className="flex items-center gap-2">
                            <ButtonGroup>
                                <Button variant={view === "list" ? "outline" : "outline"}
                                    className={cn("rounded-r-none", view === "list" && "bg-accent")}
                                    onClick={() => (onViewChange("list"))}>
                                    <List className="size-4" />
                                </Button>
                                <Button variant={view === "grid" ? "outline" : "outline"}
                                    className={cn("rounded-l-none border-l", view === "grid" && "bg-accent")}
                                    onClick={() => (onViewChange("grid"))}>
                                    <LayoutGrid className="size-4" />
                                </Button>
                            </ButtonGroup>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RepositoryToolbar