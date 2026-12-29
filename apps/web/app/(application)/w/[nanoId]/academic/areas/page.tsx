import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AreaEvaluationList } from "@/components/application/academic/areas/area-evaluation-list"
import { AreasSubjectsTab } from "@/components/application/settings/institutional/areas-subjects-tab"

export default function AcademicAreasPage() {
    return (
        <AcademicPageWrapper tabId="areas">
            <Tabs defaultValue="areas" className="gap-6">
                <TabsList>
                    <TabsTrigger value="areas">Áreas</TabsTrigger>
                    <TabsTrigger value="evaluation">Cómo evalúan</TabsTrigger>
                </TabsList>
                <TabsContent value="areas">
                    <AreasSubjectsTab />
                </TabsContent>
                <TabsContent value="evaluation">
                    <AreaEvaluationList />
                </TabsContent>
            </Tabs>
        </AcademicPageWrapper>
    )
}
