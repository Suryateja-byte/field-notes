package com.fieldnotes.ai;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Response body for {@code POST /analyze-note}.
 *
 * <p>Unknown properties are ignored so the client keeps working if the service
 * adds fields in a future version.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class AnalyzeNoteResponse {

    private String category;
    private String priority;

    @JsonProperty("priority_score")
    private double priorityScore;

    @JsonProperty("category_score")
    private double categoryScore;

    private String summary;

    @JsonProperty("action_item")
    private String actionItem;

    private Models models;

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public double getPriorityScore() {
        return priorityScore;
    }

    public void setPriorityScore(double priorityScore) {
        this.priorityScore = priorityScore;
    }

    public double getCategoryScore() {
        return categoryScore;
    }

    public void setCategoryScore(double categoryScore) {
        this.categoryScore = categoryScore;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getActionItem() {
        return actionItem;
    }

    public void setActionItem(String actionItem) {
        this.actionItem = actionItem;
    }

    public Models getModels() {
        return models;
    }

    public void setModels(Models models) {
        this.models = models;
    }

    @Override
    public String toString() {
        return "AnalyzeNoteResponse{category=" + category
                + ", priority=" + priority
                + ", priorityScore=" + priorityScore
                + ", categoryScore=" + categoryScore
                + ", summary=" + summary
                + ", actionItem=" + actionItem
                + ", models=" + models + "}";
    }

    /** Which framework backed each part of the result. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Models {

        @JsonProperty("priority_model")
        private String priorityModel;

        @JsonProperty("category_model")
        private String categoryModel;

        public String getPriorityModel() {
            return priorityModel;
        }

        public void setPriorityModel(String priorityModel) {
            this.priorityModel = priorityModel;
        }

        public String getCategoryModel() {
            return categoryModel;
        }

        public void setCategoryModel(String categoryModel) {
            this.categoryModel = categoryModel;
        }

        @Override
        public String toString() {
            return "Models{priorityModel=" + priorityModel
                    + ", categoryModel=" + categoryModel + "}";
        }
    }
}
