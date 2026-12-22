#ifndef JSON_WRITER_H
#define JSON_WRITER_H

#include <iomanip>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

// Small helpers to print JSON without an external library.

inline string jsonString(const string& text) {

    ostringstream out;
    out << '"';

    for (char c : text) {
        switch (c) {
            case '"':  out << "\\\""; break;
            case '\\': out << "\\\\"; break;
            case '\n': out << "\\n"; break;
            case '\r': out << "\\r"; break;
            case '\t': out << "\\t"; break;
            default:
                if (static_cast<unsigned char>(c) < 0x20)
                    out << "\\u" << hex << setw(4) << setfill('0')
                        << static_cast<int>(c) << dec;
                else
                    out << c;
        }
    }

    out << '"';
    return out.str();
}

inline string jsonBool(bool value) {
    return value ? "true" : "false";
}

// Prints value, or null when value equals emptyValue (e.g. -1 for empty frame).
inline string jsonIntOrNull(long long value, long long emptyValue = -1) {
    return value == emptyValue ? "null" : to_string(value);
}

inline string jsonIntArray(const vector<int>& values, bool minusOneAsNull = false) {

    string out = "[";

    for (size_t i = 0; i < values.size(); i++) {
        if (i > 0)
            out += ",";
        out += minusOneAsNull ? jsonIntOrNull(values[i]) : to_string(values[i]);
    }

    return out + "]";
}

inline string jsonRatio(long long part, long long total) {

    ostringstream out;
    out << fixed << setprecision(4)
        << (total == 0 ? 0.0 : static_cast<double>(part) / total);
    return out.str();
}

#endif
