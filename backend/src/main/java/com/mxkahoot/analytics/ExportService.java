package com.mxkahoot.analytics;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExportService {

    private static final String NOT_ANSWERED = "Not Answered";
    private static final int FIXED_COLUMN_COUNT = 5; // Player ID, Nickname, Email, Rank, Score

    public byte[] exportGameResultToExcel(GameResult result) throws IOException {
        try (var workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Results");

            CellStyle headerStyle = headerStyle(workbook);
            CellStyle textStyle = bodyStyle(workbook, HorizontalAlignment.LEFT, false);
            CellStyle numericStyle = bodyStyle(workbook, HorizontalAlignment.CENTER, false);
            CellStyle wrappedTextStyle = bodyStyle(workbook, HorizontalAlignment.LEFT, true);

            List<QuestionResult> questions = result.getQuestionResults().stream()
                    .sorted(Comparator.comparingInt(QuestionResult::getQuestionIndex))
                    .toList();

            // answers[questionIndex][playerId] -> answer text, built once so per-player
            // lookups below are O(1) instead of re-scanning playerQuestionAnswers per cell.
            Map<Integer, Map<String, String>> answersByQuestionAndPlayer = result.getPlayerQuestionAnswers()
                    .stream()
                    .collect(Collectors.groupingBy(
                            PlayerQuestionAnswer::getQuestionIndex,
                            Collectors.toMap(PlayerQuestionAnswer::getPlayerId,
                                    a -> a.getAnswerText() == null || a.getAnswerText().isBlank()
                                            ? NOT_ANSWERED : a.getAnswerText(),
                                    (existing, replacement) -> existing)));

            int totalColumns = FIXED_COLUMN_COUNT + questions.size();
            Row header = sheet.createRow(0);
            header.setHeightInPoints(20);
            String[] fixedColumns = {"Player ID", "Nickname", "Email", "Rank", "Score"};
            for (int i = 0; i < fixedColumns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(fixedColumns[i]);
                cell.setCellStyle(headerStyle);
            }
            for (int i = 0; i < questions.size(); i++) {
                Cell cell = header.createCell(FIXED_COLUMN_COUNT + i);
                cell.setCellValue("Q" + (questions.get(i).getQuestionIndex() + 1)
                        + ": " + questions.get(i).getQuestionText());
                cell.setCellStyle(headerStyle);
            }

            // Rank/Score are numeric (center-aligned); Player ID/Nickname/Email/answers
            // are descriptive text (left-aligned, wrapped since answer text can be long).
            List<PlayerResult> players = result.getPlayerResults();
            for (int i = 0; i < players.size(); i++) {
                PlayerResult p = players.get(i);
                Row row = sheet.createRow(i + 1);
                setCell(row, 0, p.getPlayerId(), textStyle);
                setCell(row, 1, p.getNickname(), textStyle);
                setCell(row, 2, p.getEmail() == null ? "" : p.getEmail(), textStyle);
                setCell(row, 3, p.getRank(), numericStyle);
                setCell(row, 4, p.getTotalScore(), numericStyle);

                for (int q = 0; q < questions.size(); q++) {
                    int questionIndex = questions.get(q).getQuestionIndex();
                    String answer = answersByQuestionAndPlayer
                            .getOrDefault(questionIndex, Map.of())
                            .getOrDefault(p.getPlayerId(), NOT_ANSWERED);
                    setCell(row, FIXED_COLUMN_COUNT + q, answer, wrappedTextStyle);
                }
            }

            for (int i = 0; i < totalColumns; i++) sheet.autoSizeColumn(i);
            // autoSizeColumn ignores wrap-text, so question-answer columns can end up
            // too narrow once wrapping is applied; give them a sane minimum width.
            for (int i = FIXED_COLUMN_COUNT; i < totalColumns; i++) {
                if (sheet.getColumnWidth(i) < 6000) sheet.setColumnWidth(i, 6000);
            }
            sheet.createFreezePane(FIXED_COLUMN_COUNT, 1);

            var out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    private static void setCell(Row row, int column, String value, CellStyle style) {
        Cell cell = row.createCell(column);
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private static void setCell(Row row, int column, long value, CellStyle style) {
        Cell cell = row.createCell(column);
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private static CellStyle headerStyle(Workbook workbook) {
        Font font = workbook.createFont();
        font.setBold(true);

        CellStyle style = workbook.createCellStyle();
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.CENTER);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(true);
        style.setFillForegroundColor(IndexedColors.LIGHT_CORNFLOWER_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        applyBorders(style);
        return style;
    }

    private static CellStyle bodyStyle(Workbook workbook, HorizontalAlignment alignment, boolean wrap) {
        CellStyle style = workbook.createCellStyle();
        style.setAlignment(alignment);
        style.setVerticalAlignment(VerticalAlignment.CENTER);
        style.setWrapText(wrap);
        applyBorders(style);
        return style;
    }

    private static void applyBorders(CellStyle style) {
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
    }
}
