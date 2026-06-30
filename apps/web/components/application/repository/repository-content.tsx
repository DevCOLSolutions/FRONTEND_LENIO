import React from 'react'
import { RepositoryList } from './repository-list'
import { Section, ViewMode } from '@/components/application/repository/repository-container'
import { RepoNode } from '@/types/RepoNode'
import { useRepositorio } from '@/hooks/repository/use-repository'
import { RepositoryGrid } from './repository-grid'

type RepositoryContentProps = {
    view: ViewMode
    activeSection: Section
    items: RepoNode[]
    isLoading: boolean
    onOpenFolder: (folder: RepoNode) => void
}

const RepositoryContent = ({ view, activeSection, items, isLoading, onOpenFolder }: RepositoryContentProps) => {
    if (view === "grid") {
        return (
            <div className='flex-1'>
                <RepositoryGrid items={items} isLoading={isLoading} onOpenFolder={onOpenFolder} />
            </div>
        )
    }
    return (
        <div className='flex-1'>
            <RepositoryList items={items} isLoading={isLoading} onOpenFolder={onOpenFolder} />
        </div>
    )
}

export default RepositoryContent